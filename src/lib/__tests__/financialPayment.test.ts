import { describe, it, expect, vi, beforeEach } from 'vitest'

// Cliente Supabase simulado: guarda as contas "do banco" e registra os updates.
const db = vi.hoisted(() => ({
  rows: new Map<string, Record<string, unknown>>(),
  updates: [] as Record<string, unknown>[],
}))

vi.mock('@/lib/supabase', () => {
  const from = () => {
    let filterId = ''
    let patch: Record<string, unknown> | null = null
    const chain = {
      select: () => chain,
      update: (values: Record<string, unknown>) => {
        patch = values
        return chain
      },
      eq: (_col: string, value: string) => {
        filterId = value
        return chain
      },
      single: async () => {
        const row = db.rows.get(filterId)
        if (!row) return { data: null, error: { code: 'PGRST116', message: 'no rows' } }
        if (patch) {
          db.updates.push({ id: filterId, ...patch })
          Object.assign(row, patch)
        }
        return { data: { ...row }, error: null }
      },
    }
    return chain
  }
  return { supabase: { from }, isSupabaseConfigured: true }
})

// A store de sessão real assina eventos de autenticação; aqui só a empresa importa.
vi.mock('@/lib/store/auth', () => ({ getCurrentCompanyId: () => 'empresa' }))

import { payFinancialAccount } from '@/lib/api/financial'

beforeEach(() => {
  db.rows.clear()
  db.updates.length = 0
  db.rows.set('conta-1', {
    id: 'conta-1',
    company_id: 'empresa',
    type: 'payable',
    description: 'Aluguel',
    category: 'Aluguel',
    amount: 1000,
    paid_amount: 0,
    due_date: '2026-12-05',
    status: 'pending',
    notes: 'nota original',
    created_at: '2026-11-01T00:00:00Z',
    updated_at: '2026-11-01T00:00:00Z',
  })
})

describe('payFinancialAccount com banco (regressão: buscava a conta na lista de teste)', () => {
  it('paga uma conta que existe só no banco', async () => {
    const result = await payFinancialAccount({ accountId: 'conta-1', paidAmount: 1000, paidAt: '2026-11-28T12:00:00Z' })
    expect(result.status).toBe('paid')
    expect(result.paidAmount).toBe(1000)
    expect(db.updates).toHaveLength(1)
  })

  it('pagamento parcial mantém pendente e preserva a nota', async () => {
    const result = await payFinancialAccount({ accountId: 'conta-1', paidAmount: 400, paidAt: '2026-11-28T12:00:00Z' })
    expect(result.status).toBe('pending')
    expect(db.updates[0].notes).toBe('nota original')
  })

  it('pagamentos parciais se somam: 400 + 600 quitam uma conta de 1.000', async () => {
    await payFinancialAccount({ accountId: 'conta-1', paidAmount: 400, paidAt: '2026-11-28T12:00:00Z' })
    const result = await payFinancialAccount({ accountId: 'conta-1', paidAmount: 600, paidAt: '2026-11-29T12:00:00Z' })
    expect(result.paidAmount).toBe(1000)
    expect(result.status).toBe('paid')
  })

  it('conta inexistente (ou de outra empresa, barrada pela RLS) dá erro e não grava', async () => {
    await expect(payFinancialAccount({ accountId: 'nao-existe', paidAmount: 10, paidAt: '2026-11-28T12:00:00Z' })).rejects.toThrow('Erro ao pagar conta')
    expect(db.updates).toHaveLength(0)
  })
})

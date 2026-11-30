// Demonstração: mesma interface de src/lib/api/cashRegister.ts, dados só em memória.
// Fechamento calculado como calc_fechamento_caixa / caixa_saldo_esperado (migration 020).
import type * as Real from '@/lib/api/cashRegister'
import type { CashMovement, CashRegister } from '@/lib/schemas/sales'
import { DEMO_COMPANY } from '../data/identity'
import { db, demoId, latency, nowIso, round2 } from '../data/store'
import { expectedCash } from './sales'

export type CashClosingReport = Real.CashClosingReport

export function recordOpen(params: { operatorId: string; operatorName: string; initialAmount: number; notes?: string }, at = new Date()): CashRegister {
  const state = db()
  if (state.cashRegisters.some((r) => r.operatorId === params.operatorId && r.status === 'open')) {
    // No app, o insert falha e a mensagem exibida é a genérica.
    throw new Error('Erro ao abrir caixa')
  }
  const register: CashRegister = {
    id: demoId(),
    companyId: DEMO_COMPANY.id,
    operatorId: params.operatorId,
    operatorName: params.operatorName,
    status: 'open',
    openingDate: nowIso(at),
    initialAmount: params.initialAmount,
    totalSales: 0,
    totalWithdrawals: 0,
    totalDeposits: 0,
    openingNotes: params.notes,
  }
  state.cashRegisters.push(register)
  return register
}

export function recordClose(cashRegisterId: string, finalAmount: number, notes?: string, at = new Date()): CashRegister {
  const r = db().cashRegisters.find((x) => x.id === cashRegisterId)
  if (!r || r.status === 'closed') throw new Error('Erro ao fechar caixa')
  r.status = 'closed'
  r.closingDate = nowIso(at)
  r.finalAmount = finalAmount
  r.closingNotes = notes
  return r
}

export function recordMovement(
  type: 'withdrawal' | 'deposit',
  params: { cashRegisterId: string; operatorId: string; amount: number; description: string; category?: string },
  at = new Date()
): CashMovement {
  const state = db()
  const r = state.cashRegisters.find((x) => x.id === params.cashRegisterId)
  if (!r || r.status !== 'open') throw new Error(type === 'withdrawal' ? 'Erro ao registrar sangria' : 'Erro ao registrar suprimento')
  if (type === 'withdrawal') r.totalWithdrawals = round2(r.totalWithdrawals + params.amount)
  else r.totalDeposits = round2(r.totalDeposits + params.amount)
  const movement: CashMovement = {
    id: demoId(),
    cashRegisterId: r.id,
    companyId: DEMO_COMPANY.id,
    operatorId: params.operatorId,
    type,
    amount: params.amount,
    description: params.description,
    category: params.category,
    balanceAfter: 0,
    createdAt: nowIso(at),
  }
  // Fidelidade: o app grava balance_after = 0 em sangria/suprimento (pendência conhecida, PROXIMOS_PASSOS P2).
  state.cashMovements.push(movement)
  return movement
}

export const openCashRegister: typeof Real.openCashRegister = async (params) => {
  await latency(300)
  return { ...recordOpen(params) }
}

export const closeCashRegister: typeof Real.closeCashRegister = async ({ cashRegisterId, finalAmount, notes }) => {
  await latency(300)
  recordClose(cashRegisterId, finalAmount, notes)
  const report = closingReport(cashRegisterId)!
  return {
    cashRegisterId,
    expectedBalance: report.expectedCash,
    finalAmount,
    difference: report.difference ?? round2(finalAmount - report.expectedCash),
    replay: false,
  }
}

// A API real não recebe operatorId: o operador é o dono da caixa (o demo só repete essa regra).
export const registerWithdrawal: typeof Real.registerWithdrawal = async ({ cashRegisterId, amount, description }) => {
  await latency()
  const owner = db().cashRegisters.find((x) => x.id === cashRegisterId)?.operatorId ?? ''
  const m = recordMovement('withdrawal', { cashRegisterId, operatorId: owner, amount, description })
  return { movementId: m.id, balanceAfter: closingReport(cashRegisterId)!.expectedCash, replay: false }
}

export const registerDeposit: typeof Real.registerDeposit = async ({ cashRegisterId, amount, description }) => {
  await latency()
  const owner = db().cashRegisters.find((x) => x.id === cashRegisterId)?.operatorId ?? ''
  const m = recordMovement('deposit', { cashRegisterId, operatorId: owner, amount, description })
  return { movementId: m.id, balanceAfter: closingReport(cashRegisterId)!.expectedCash, replay: false }
}

export const getCashRegister: typeof Real.getCashRegister = async (id) => {
  await latency(80)
  const r = db().cashRegisters.find((x) => x.id === id)
  return r ? { ...r } : null
}

export const getCashMovements: typeof Real.getCashMovements = async (cashRegisterId) => {
  await latency(80)
  return db()
    .cashMovements.filter((m) => m.cashRegisterId === cashRegisterId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((m) => ({ ...m }))
}

// Mesma regra da API real: soma os pagamentos por forma, sem vendas canceladas.
export const getSalePaymentTotals: typeof Real.getSalePaymentTotals = async (cashRegisterId) => {
  await latency(200)
  const totals = new Map<string, number>()
  for (const sale of db().sales) {
    if (sale.cashRegisterId !== cashRegisterId || sale.status === 'cancelled') continue
    for (const p of sale.payments) totals.set(p.method, (totals.get(p.method) ?? 0) + p.amount)
  }
  return [...totals].map(([method, total]) => ({ method, total: round2(total) }))
}

export const getOpenCashRegister: typeof Real.getOpenCashRegister = async (operatorId) => {
  await latency(80)
  const r = db().cashRegisters.find((x) => x.operatorId === operatorId && x.status === 'open')
  return r ? { ...r } : null
}

export function closingReport(cashRegisterId: string): CashClosingReport | null {
  const state = db()
  const r = state.cashRegisters.find((x) => x.id === cashRegisterId)
  if (!r) return null
  const sales = state.sales.filter((s) => s.cashRegisterId === r.id)
  const completed = sales.filter((s) => s.status === 'completed')
  const cancelled = sales.filter((s) => s.status === 'cancelled')
  const movs = state.cashMovements.filter((m) => m.cashRegisterId === r.id)
  const sum = (type: CashMovement['type']) => round2(movs.filter((m) => m.type === type).reduce((s, m) => s + m.amount, 0))

  const paymentsByMethod: Record<string, number> = {}
  for (const s of completed) {
    for (const p of s.payments) paymentsByMethod[p.method] = round2((paymentsByMethod[p.method] ?? 0) + p.amount)
  }
  const cashPaidAll = round2(sales.flatMap((s) => s.payments).filter((p) => p.method === 'cash').reduce((s, p) => s + p.amount, 0))
  const expected = expectedCash(r.id)

  return {
    cashRegisterId: r.id,
    status: r.status,
    openedAt: r.openingDate,
    closedAt: r.closingDate ?? null,
    operatorName: r.operatorName,
    initialAmount: r.initialAmount,
    salesCount: completed.length,
    salesTotal: round2(completed.reduce((s, x) => s + x.total, 0)),
    cancelledCount: cancelled.length,
    cancelledTotal: round2(cancelled.reduce((s, x) => s + x.total, 0)),
    paymentsByMethod,
    withdrawals: sum('withdrawal'),
    deposits: sum('deposit'),
    refunds: sum('refund'),
    expectedCash: expected,
    informedCash: r.finalAmount ?? null,
    difference: r.status === 'closed' && r.finalAmount !== undefined ? round2(r.finalAmount - expected) : null,
    cashConsistent: cashPaidAll === sum('sale'),
  }
}

export const getCashClosingReport: typeof Real.getCashClosingReport = async (id) => {
  await latency()
  return closingReport(id)
}

export const getCashClosingPeriod: typeof Real.getCashClosingPeriod = async (start, end) => {
  await latency()
  const s = start.toISOString()
  const e = end.toISOString()
  return db()
    .cashRegisters.filter((r) => r.openingDate >= s && r.openingDate < e)
    .sort((a, b) => b.openingDate.localeCompare(a.openingDate))
    .map((r) => closingReport(r.id)!)
}

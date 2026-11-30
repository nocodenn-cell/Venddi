import { describe, it, expect, beforeEach } from 'vitest'
import '../data/seed'
import { db, resetDemoState } from '../data/store'
import { DEMO_COMPANY, DEMO_USER } from '../data/identity'
import * as demoSales from '../api/sales'
import * as demoProducts from '../api/products'
import * as demoCash from '../api/cashRegister'
import * as demoFinancial from '../api/financial'
import * as demoFiscal from '../api/fiscal'
import * as realSales from '@/lib/api/sales'
import * as realProducts from '@/lib/api/products'

type Item = Parameters<typeof realSales.createSale>[0]['items'][number]
type Pay = Parameters<typeof realSales.createSale>[0]['payments'][number]

const item = (productId: string, quantity: number, unitPrice: number): Item => ({
  productId,
  productName: 'Item',
  quantity,
  unitPrice,
  discount: 0,
  subtotal: Math.round(unitPrice * quantity * 100) / 100,
})
const pay = (method: Pay['method'], amount: number): Pay => ({ method, amount, installments: 1, changeAmount: 0 })

async function openRegisterId() {
  const r = await demoCash.getOpenCashRegister(DEMO_USER.id)
  if (!r) throw new Error('seed sem caixa aberto')
  return r.id
}

function saleParams(items: Item[], payments: Pay[], discount = 0, cashRegisterId?: string) {
  return {
    idempotencyKey: crypto.randomUUID(),
    companyId: DEMO_COMPANY.id,
    items,
    payments,
    operatorId: DEMO_USER.id,
    operatorName: DEMO_USER.fullName,
    cashRegisterId,
    discount,
    additionalExpenses: 0,
  }
}

beforeEach(() => resetDemoState())

describe('Demonstração — paridade com as regras do app', () => {
  // O createSale real roda sem Supabase nos testes (modo mock) e valida no cliente antes de gravar.
  const cases: [string, Item[], Pay[], number][] = [
    ['desconto acima de 5%', [item('p', 1, 100)], [pay('cash', 94)], 6],
    ['desconto com cartão', [item('p', 1, 100)], [pay('debit_card', 97)], 3],
    ['pagamento diferente do total', [item('p', 2, 10)], [pay('pix', 19)], 0],
    ['desconto de 5% em dinheiro', [item('p', 1, 100)], [pay('cash', 95)], 5],
  ]

  for (const [name, items, payments, discount] of cases) {
    it(`mesma decisão do app: ${name}`, async () => {
      const real = await realSales.createSale(saleParams(items, payments, discount)).then(() => 'ok', (e: Error) => e.message)
      let demo = 'ok'
      try {
        demoSales.validateSaleInput({ items, payments, discount, additionalExpenses: 0 })
      } catch (e) {
        demo = (e as Error).message
      }
      expect(demo).toBe(real)
    })
  }

  it('productSchema da demo tem os mesmos campos e decisões do real', () => {
    expect(Object.keys(demoProducts.productSchema.shape).sort()).toEqual(Object.keys(realProducts.productSchema.shape).sort())
    const samples = [
      { name: 'Arroz', sku: 'A1', costPrice: 1, sellPrice: 2, stockQuantity: 1, minStock: 0 },
      { name: 'A', sku: '', costPrice: -1, sellPrice: 0, stockQuantity: 1.5, minStock: -1 },
    ]
    for (const s of samples) {
      expect(demoProducts.productSchema.safeParse(s).success).toBe(realProducts.productSchema.safeParse(s).success)
    }
  })
})

describe('Demonstração — dados fictícios coerentes', () => {
  it('saldo de cada produto bate com as movimentações', () => {
    const { products, stockMovements } = db()
    for (const p of products) {
      const net = stockMovements.filter((m) => m.productId === p.id).reduce((s, m) => s + (m.type === 'in' ? m.quantity : -m.quantity), 0)
      expect(net).toBe(p.stockQuantity)
    }
  })

  it('dinheiro das vendas bate com o caixa em todos os caixas', () => {
    for (const r of db().cashRegisters) expect(demoCash.closingReport(r.id)!.cashConsistent).toBe(true)
  })

  it('tem caixa aberto hoje, histórico fechado, estoque baixo e cancelamento', async () => {
    const { cashRegisters, sales, products } = db()
    expect(await demoCash.getOpenCashRegister(DEMO_USER.id)).not.toBeNull()
    expect(cashRegisters.filter((r) => r.status === 'closed').length).toBeGreaterThanOrEqual(6)
    expect(products.some((p) => p.stockQuantity <= p.minStock)).toBe(true)
    expect(sales.some((s) => s.status === 'cancelled' && s.cancellationReason)).toBe(true)
  })

  it('não usa o status "vencido", que o app não aplica sozinho', () => {
    expect(db().financialAccounts.some((a) => a.status === 'overdue')).toBe(false)
  })
})

describe('Demonstração — fluxo de venda simulada', () => {
  it('venda em dinheiro baixa estoque, registra movimento e entra no caixa', async () => {
    const regId = await openRegisterId()
    const product = db().products.find((p) => p.stockQuantity > 5)!
    const before = product.stockQuantity
    const expectedBefore = demoCash.closingReport(regId)!.expectedCash
    const total = Math.round(product.sellPrice * 2 * 100) / 100

    const sale = await demoSales.createSale(saleParams([item(product.id, 2, product.sellPrice)], [pay('cash', total)], 0, regId))

    expect(sale.status).toBe('completed')
    expect(db().products.find((p) => p.id === product.id)!.stockQuantity).toBe(before - 2)
    expect(db().stockMovements.some((m) => m.referenceId === sale.id && m.type === 'out')).toBe(true)
    expect(demoCash.closingReport(regId)!.expectedCash).toBeCloseTo(expectedBefore + total, 2)
    const { sales } = await demoSales.getSales({ limit: 1 })
    expect(sales[0].id).toBe(sale.id)
  })

  it('recusa venda acima do estoque com a mensagem do app e sem alterar nada', async () => {
    const regId = await openRegisterId()
    const product = db().products[0]
    const snapshot = JSON.stringify(db())
    await expect(
      demoSales.createSale(saleParams([item(product.id, product.stockQuantity + 1, product.sellPrice)], [pay('pix', Math.round(product.sellPrice * (product.stockQuantity + 1) * 100) / 100)], 0, regId))
    ).rejects.toThrow('Estoque insuficiente para um dos produtos')
    expect(JSON.stringify(db())).toBe(snapshot)
  })

  it('recusa venda sem caixa aberto', async () => {
    const product = db().products[0]
    await expect(demoSales.createSale(saleParams([item(product.id, 1, product.sellPrice)], [pay('pix', product.sellPrice)]))).rejects.toThrow('Erro ao criar venda')
  })

  it('cancelamento devolve estoque, estorna dinheiro e não cancela duas vezes', async () => {
    const regId = await openRegisterId()
    const product = db().products.find((p) => p.stockQuantity > 5)!
    const sale = await demoSales.createSale(saleParams([item(product.id, 1, product.sellPrice)], [pay('cash', product.sellPrice)], 0, regId))
    const stock = db().products.find((p) => p.id === product.id)!.stockQuantity

    const cancelled = await demoSales.cancelSale(sale.id, 'Cliente desistiu', DEMO_USER.id)
    expect(cancelled.status).toBe('cancelled')
    expect(cancelled.cancellationReason).toBe('Cliente desistiu')
    expect(db().products.find((p) => p.id === product.id)!.stockQuantity).toBe(stock + 1)
    expect(db().cashMovements.some((m) => m.type === 'refund' && m.referenceId === sale.id)).toBe(true)
    // Como no banco: o pagamento em dinheiro e o movimento de venda continuam; o estorno entra à parte.
    expect(demoCash.closingReport(regId)!.cashConsistent).toBe(true)
    expect(demoCash.closingReport(regId)!.refunds).toBeGreaterThan(0)
    await expect(demoSales.cancelSale(sale.id, 'de novo', DEMO_USER.id)).rejects.toThrow('Erro ao cancelar venda')
  })

  it('caixa: sangria, suprimento e fechamento com diferença', async () => {
    const regId = await openRegisterId()
    const expected = demoCash.closingReport(regId)!.expectedCash
    await demoCash.registerWithdrawal({ cashRegisterId: regId, amount: 20, description: 'Teste', idempotencyKey: 'demo-san-1' })
    await demoCash.registerDeposit({ cashRegisterId: regId, amount: 5, description: 'Teste', idempotencyKey: 'demo-sup-1' })
    await demoCash.closeCashRegister({ cashRegisterId: regId, finalAmount: expected - 15 - 1, idempotencyKey: 'demo-fech-1' })
    const report = demoCash.closingReport(regId)!
    expect(report.status).toBe('closed')
    expect(report.expectedCash).toBeCloseTo(expected - 15, 2)
    expect(report.difference).toBeCloseTo(-1, 2)
    await expect(demoCash.registerWithdrawal({ cashRegisterId: regId, amount: 1, description: 'x', idempotencyKey: 'demo-san-2' })).rejects.toThrow()
  })

  it('entrada de estoque exige quantidade inteira positiva', async () => {
    const p = db().products[0]
    await expect(demoProducts.registerStockEntry({ productId: p.id, quantity: 0 })).rejects.toThrow()
    const { newBalance } = await demoProducts.registerStockEntry({ productId: p.id, quantity: 10, reason: 'Compra NF 1' })
    expect(newBalance).toBe(p.stockQuantity)
  })

  it('pagamento de conta: parciais se somam e a conta fica paga ao cobrir o total', async () => {
    const acc = db().financialAccounts.find((a) => a.status === 'pending')!
    const half = Math.round((acc.amount / 2) * 100) / 100
    expect((await demoFinancial.payFinancialAccount({ accountId: acc.id, paidAmount: half, paidAt: new Date().toISOString() })).status).toBe('pending')
    expect((await demoFinancial.payFinancialAccount({ accountId: acc.id, paidAmount: acc.amount - half, paidAt: new Date().toISOString() })).status).toBe('paid')
  })

  it('não emite documento fiscal', async () => {
    await expect(demoFiscal.emitNfceForSale({} as Parameters<typeof demoFiscal.emitNfceForSale>[0])).rejects.toThrow('Indisponível na demonstração')
  })
})

describe('Demonstração — reinício', () => {
  it('volta exatamente aos dados iniciais (mesmas quantidades e totais)', async () => {
    const summary = () => ({
      stock: db().products.map((p) => [p.sku, p.stockQuantity]),
      sales: db().sales.length,
      total: db().sales.reduce((s, x) => s + x.total, 0).toFixed(2),
      accounts: db().financialAccounts.map((a) => a.status),
    })
    const initial = summary()
    const regId = await openRegisterId()
    const p = db().products.find((x) => x.stockQuantity > 5)!
    await demoSales.createSale(saleParams([item(p.id, 1, p.sellPrice)], [pay('pix', p.sellPrice)], 0, regId))
    expect(summary()).not.toEqual(initial)
    resetDemoState()
    expect(summary()).toEqual(initial)
  })
})

describe('Demonstração — isolamento do código', () => {
  // Código-fonte da demo (fora dos testes), lido como texto pelo Vite.
  const sources = import.meta.glob(['../**/*.{ts,tsx}', '!../__tests__/**'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
  const files = Object.keys(sources)
  const readFileSync = (f: string) => sources[f]

  it('encontra os arquivos da demo', () => {
    expect(files.length).toBeGreaterThan(10)
  })

  it('nenhum arquivo da demo importa (em tempo de execução) o Supabase, a sessão ou as APIs reais', () => {
    for (const f of files) {
      const code = readFileSync(f)
      const runtimeImports = [...code.matchAll(/^import\s+(?!type\b)[^'"]*from\s+'([^']+)'/gm)].map((m) => m[1])
      for (const spec of runtimeImports) {
        expect(spec, `${f} importa ${spec}`).not.toMatch(/^@supabase|^@\/lib\/supabase$|^@\/lib\/services\/auth$|^@\/lib\/api\/(products|sales|cashRegister|financial|fiscal|subscription|employees)$/)
      }
    }
  })

  it('a demo não usa rede nem armazenamento do navegador', () => {
    for (const f of files) {
      const code = readFileSync(f).replace(/\/\/.*$/gm, '')
      expect(code, f).not.toMatch(/\bfetch\(|XMLHttpRequest|localStorage\.|sessionStorage\.|indexedDB|navigator\.sendBeacon/)
    }
  })

  it('a loja e o usuário da demo são fictícios', () => {
    expect(DEMO_COMPANY.name).toMatch(/fictício/)
    expect(DEMO_USER.email.endsWith('.invalid')).toBe(true)
  })
})

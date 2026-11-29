// Demonstração: mesma interface de src/lib/api/sales.ts, dados só em memória.
// Regras espelhadas de createSale (cliente) + RPC create_atomic_sale e cancel_sale_with_reversal (banco).
import type * as Real from '@/lib/api/sales'
import type { Sale } from '@/lib/schemas/sales'
import { stockErrorMessage } from '@/lib/stockErrors'
import { DEMO_COMPANY } from '../data/identity'
import { db, demoId, latency, nowIso, round2 } from '../data/store'

type CreateSaleParams = Parameters<typeof Real.createSale>[0]

/** Validações feitas no cliente pelo createSale real, na mesma ordem e com as mesmas mensagens. */
export function validateSaleInput(params: Pick<CreateSaleParams, 'items' | 'payments' | 'discount' | 'additionalExpenses'>) {
  const { items, payments, discount = 0, additionalExpenses = 0 } = params
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)
  const total = subtotal - discount + additionalExpenses
  if (discount < 0 || discount > Math.round(subtotal * 5) / 100 + 0.001) {
    throw new Error('Desconto máximo de 5% sem autorização do gerente')
  }
  if (discount > 0 && payments.some((p) => p.method !== 'cash')) {
    throw new Error('Venda com desconto só pode ser paga em dinheiro')
  }
  const totalPayments = payments.reduce((sum, p) => sum + p.amount, 0)
  if (Math.abs(totalPayments - total) > 0.01) {
    throw new Error('Total dos pagamentos não corresponde ao total da venda')
  }
  return { subtotal, total }
}

/**
 * Núcleo da venda (equivalente à RPC atômica): caixa aberto, produtos da empresa,
 * estoque suficiente, baixa de estoque com movimento e entrada em dinheiro no caixa.
 * `at` só é usado para montar o histórico fictício de dias anteriores.
 */
export function recordSale(params: CreateSaleParams, at: Date = new Date()): Sale {
  const { subtotal, total } = validateSaleInput(params)
  const state = db()

  const register = state.cashRegisters.find((r) => r.id === params.cashRegisterId)
  // No app, erros da RPC que não são de estoque chegam como "Erro ao criar venda".
  if (!register || register.status !== 'open') throw new Error('Erro ao criar venda')

  for (const item of params.items) {
    const product = state.products.find((p) => p.id === item.productId)
    if (!product) throw new Error('Erro ao criar venda')
    if (product.stockQuantity < item.quantity) {
      throw new Error(stockErrorMessage(new Error(`Insufficient stock for product: ${product.id}`)) ?? 'Erro ao criar venda')
    }
  }

  const id = demoId()
  const saleNumber = state.nextSaleNumber++
  const createdAt = nowIso(at)

  for (const item of params.items) {
    const product = state.products.find((p) => p.id === item.productId)!
    product.stockQuantity -= item.quantity
    product.updatedAt = createdAt
    state.stockMovements.push({
      id: demoId(),
      productId: product.id,
      type: 'out',
      quantity: item.quantity,
      reason: `Venda #${saleNumber}`,
      referenceType: 'sale',
      referenceId: id,
      balanceAfter: product.stockQuantity,
      createdAt,
    })
  }

  const cash = round2(params.payments.filter((p) => p.method === 'cash').reduce((s, p) => s + p.amount, 0))
  if (cash > 0) {
    register.totalSales = round2(register.totalSales + cash)
    state.cashMovements.push({
      id: demoId(),
      cashRegisterId: register.id,
      companyId: DEMO_COMPANY.id,
      operatorId: params.operatorId,
      type: 'sale',
      amount: cash,
      description: `Venda #${saleNumber}`,
      referenceType: 'sale',
      referenceId: id,
      balanceAfter: expectedCash(register.id),
      createdAt,
    })
  }

  const sale: Sale = {
    id,
    companyId: DEMO_COMPANY.id,
    saleNumber,
    customerId: params.customerId,
    customerName: params.customerName,
    operatorId: params.operatorId,
    operatorName: params.operatorName,
    cashRegisterId: params.cashRegisterId,
    items: params.items.map((i) => ({ ...i })),
    payments: params.payments.map((p) => ({ ...p })),
    subtotal,
    discount: params.discount ?? 0,
    additionalExpenses: params.additionalExpenses ?? 0,
    total,
    status: 'completed',
    notes: params.notes,
    createdAt,
    completedAt: createdAt,
  }
  state.sales.push(sale)
  return sale
}

/** Fórmula de caixa_saldo_esperado: inicial + vendas em dinheiro + suprimentos − sangrias − estornos. */
export function expectedCash(cashRegisterId: string): number {
  const state = db()
  const r = state.cashRegisters.find((x) => x.id === cashRegisterId)
  if (!r) return 0
  const movs = state.cashMovements.filter((m) => m.cashRegisterId === cashRegisterId)
  const plus = movs.filter((m) => m.type === 'sale' || m.type === 'deposit').reduce((s, m) => s + m.amount, 0)
  const minus = movs.filter((m) => m.type === 'withdrawal' || m.type === 'refund').reduce((s, m) => s + m.amount, 0)
  return round2(r.initialAmount + plus - minus)
}

const idempotency = new Map<string, Sale>()

export const createSale: typeof Real.createSale = async (params) => {
  // A validação do cliente roda antes de qualquer espera, como no app.
  validateSaleInput(params)
  await latency(400)
  const existing = idempotency.get(params.idempotencyKey)
  if (existing) return existing
  const sale = recordSale(params)
  idempotency.set(params.idempotencyKey, sale)
  return sale
}

export const getSales: typeof Real.getSales = async ({ cashRegisterId, status, startDate, endDate, limit = 50, offset = 0 }) => {
  await latency()
  let list = [...db().sales]
  if (cashRegisterId) list = list.filter((s) => s.cashRegisterId === cashRegisterId)
  if (status) list = list.filter((s) => s.status === status)
  if (startDate) list = list.filter((s) => s.createdAt >= startDate)
  if (endDate) list = list.filter((s) => s.createdAt <= endDate)
  list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return { sales: list.slice(offset, offset + limit), total: list.length }
}

/** Espelha cancel_sale_with_reversal: devolve estoque, estorna dinheiro no caixa da venda, cancela recebíveis. */
export function recordCancellation(saleId: string, reason: string, at: Date = new Date()): Sale {
  const state = db()
  const sale = state.sales.find((s) => s.id === saleId)
  // No app, falhas da RPC de cancelamento chegam como "Erro ao cancelar venda".
  if (!sale || sale.status === 'cancelled') throw new Error('Erro ao cancelar venda')
  const when = nowIso(at)

  sale.status = 'cancelled'
  sale.cancelledAt = when
  sale.cancellationReason = reason

  for (const item of sale.items) {
    const product = state.products.find((p) => p.id === item.productId)
    if (!product) continue
    product.stockQuantity += item.quantity
    state.stockMovements.push({
      id: demoId(),
      productId: product.id,
      type: 'in',
      quantity: item.quantity,
      reason: `Cancelamento da venda #${sale.saleNumber}`,
      referenceType: 'sale_cancellation',
      referenceId: sale.id,
      balanceAfter: product.stockQuantity,
      createdAt: when,
    })
  }

  const cash = round2(sale.payments.filter((p) => p.method === 'cash').reduce((s, p) => s + p.amount, 0))
  const register = state.cashRegisters.find((r) => r.id === sale.cashRegisterId)
  if (cash > 0 && register) {
    register.totalSales = round2(register.totalSales - cash)
    state.cashMovements.push({
      id: demoId(),
      cashRegisterId: register.id,
      companyId: DEMO_COMPANY.id,
      operatorId: sale.operatorId,
      type: 'refund',
      amount: cash,
      description: `Estorno venda #${sale.saleNumber}`,
      referenceType: 'sale_cancellation',
      referenceId: sale.id,
      balanceAfter: 0,
      createdAt: when,
    })
    const last = state.cashMovements[state.cashMovements.length - 1]
    last.balanceAfter = expectedCash(register.id)
  }

  for (const acc of state.financialAccounts) {
    if (acc.referenceType === 'sale' && acc.referenceId === sale.id && acc.status === 'pending') {
      acc.status = 'cancelled'
      acc.updatedAt = when
    }
  }
  return sale
}

export const cancelSale: typeof Real.cancelSale = async (saleId, reason, _operatorId) => {
  await latency(400)
  return { ...recordCancellation(saleId, reason) }
}

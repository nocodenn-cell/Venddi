// Demonstração: mesma interface de src/lib/api/financial.ts, dados só em memória.
import type * as Real from '@/lib/api/financial'
import type { FinancialAccount } from '@/lib/schemas/sales'
import { DEMO_COMPANY } from '../data/identity'
import { db, demoId, latency, nowIso } from '../data/store'

export function recordAccount(params: Parameters<typeof Real.createFinancialAccount>[0], at = new Date()): FinancialAccount {
  const now = nowIso(at)
  const account: FinancialAccount = {
    id: demoId(),
    companyId: DEMO_COMPANY.id,
    type: params.type,
    description: params.description,
    category: params.category,
    amount: params.amount,
    paidAmount: 0,
    dueDate: params.dueDate,
    status: 'pending',
    referenceType: params.referenceType,
    referenceId: params.referenceId,
    personId: params.personId,
    personType: params.personType,
    notes: params.notes,
    createdAt: now,
    updatedAt: now,
  }
  db().financialAccounts.push(account)
  return account
}

export const createFinancialAccount: typeof Real.createFinancialAccount = async (params) => {
  await latency()
  return { ...recordAccount(params) }
}

/** Soma este pagamento ao já pago; fica paga quando o acumulado cobre o total (mesma regra do app). */
export const payFinancialAccount: typeof Real.payFinancialAccount = async ({ accountId, paidAmount, paidAt, notes }) => {
  await latency()
  const a = db().financialAccounts.find((x) => x.id === accountId)
  if (!a) throw new Error('Erro ao pagar conta')
  a.paidAmount = Math.round((a.paidAmount + paidAmount) * 100) / 100
  a.paidAt = paidAt
  a.status = a.paidAmount >= a.amount ? 'paid' : 'pending'
  a.notes = notes || a.notes
  a.updatedAt = nowIso()
  return { ...a }
}

export const getFinancialAccounts: typeof Real.getFinancialAccounts = async ({ type, status, startDate, endDate, category }) => {
  await latency()
  let list = [...db().financialAccounts]
  if (type) list = list.filter((a) => a.type === type)
  if (status) list = list.filter((a) => a.status === status)
  if (startDate) list = list.filter((a) => a.dueDate >= startDate)
  if (endDate) list = list.filter((a) => a.dueDate <= endDate)
  if (category) list = list.filter((a) => a.category === category)
  return list.sort((a, b) => a.dueDate.localeCompare(b.dueDate)).map((a) => ({ ...a }))
}

export const getFinancialCategories: typeof Real.getFinancialCategories = async (type) => {
  await latency(80)
  return db()
    .financialCategories.filter((c) => c.isActive && (!type || c.type === type))
    .map((c) => ({ ...c }))
}

export const calculateCashFlow: typeof Real.calculateCashFlow = async ({ startDate, endDate }) => {
  await latency()
  const accounts = db().financialAccounts.filter((a) => a.dueDate >= startDate && a.dueDate <= endDate && a.status === 'paid')
  const income = accounts.filter((a) => a.type === 'receivable').reduce((s, a) => s + a.paidAmount, 0)
  const expenses = accounts.filter((a) => a.type === 'payable').reduce((s, a) => s + a.paidAmount, 0)
  return { initialBalance: 0, totalIncome: income, totalExpenses: expenses, finalBalance: income - expenses, movements: accounts.map((a) => ({ ...a })) }
}

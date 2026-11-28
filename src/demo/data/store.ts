// Estado da demonstração: SOMENTE em memória do navegador.
// Nada aqui fala com rede, Supabase, localStorage ou sessionStorage.
// Recarregar a página (ou "Reiniciar demonstração") volta ao estado inicial.
import type { Product } from '@/lib/api/products'
import type { Sale, CashRegister, CashMovement, FinancialAccount, FinancialCategory } from '@/lib/schemas/sales'

export interface DemoStockMovement {
  id: string
  productId: string
  type: 'in' | 'out'
  quantity: number
  reason: string
  referenceType: 'sale' | 'sale_cancellation' | 'stock_entry' | 'initial'
  referenceId?: string
  balanceAfter: number
  createdAt: string
}

export interface DemoState {
  products: Product[]
  sales: Sale[]
  stockMovements: DemoStockMovement[]
  cashRegisters: CashRegister[]
  cashMovements: CashMovement[]
  financialAccounts: FinancialAccount[]
  financialCategories: FinancialCategory[]
  nextSaleNumber: number
}

export function emptyState(): DemoState {
  return {
    products: [],
    sales: [],
    stockMovements: [],
    cashRegisters: [],
    cashMovements: [],
    financialAccounts: [],
    financialCategories: [],
    nextSaleNumber: 1,
  }
}

let state: DemoState = emptyState()
let seeded = false
let seeder: (() => void) | null = null

/** Registra a função que popula os dados fictícios (evita import circular). */
export function registerSeeder(fn: () => void) {
  seeder = fn
}

/** Estado atual; popula na primeira leitura. */
export function db(): DemoState {
  if (!seeded) {
    seeded = true
    state = emptyState()
    seeder?.()
  }
  return state
}

/** Volta ao estado inicial (dados fictícios originais). */
export function resetDemoState() {
  seeded = false
  db()
}

export function nowIso(d = new Date()) {
  return d.toISOString()
}

let counter = 0
/** UUID v4 válido (as telas e schemas usam z.string().uuid()). */
export function demoId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  counter += 1
  const hex = (n: number, len: number) => n.toString(16).padStart(len, '0').slice(-len)
  return `${hex(Date.now(), 8)}-${hex(counter, 4)}-4${hex(counter, 3)}-8${hex(counter, 3)}-${hex(Date.now() * 7 + counter, 12)}`
}

/** Pequena espera para a interface mostrar os mesmos estados de carregamento do app. */
export function latency(ms = 150) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function round2(v: number) {
  return Math.round(v * 100) / 100
}

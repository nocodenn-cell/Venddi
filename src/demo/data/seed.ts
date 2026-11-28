// Dados 100% FICTÍCIOS de um mercadinho de exemplo.
// Códigos de barras usam o prefixo 2 (faixa de uso interno de loja), para não coincidir com produtos reais.
// O histórico é montado chamando as mesmas operações da demo (abrir caixa, vender, cancelar, sangria),
// então estoque, caixa e vendas ficam sempre coerentes entre si.
import type { Product } from '@/lib/api/products'
import type { FinancialCategory, PaymentMethod } from '@/lib/schemas/sales'
import { DEMO_COMPANY, DEMO_OPERATOR_HISTORY, DEMO_USER } from './identity'
import { db, demoId, nowIso, registerSeeder, round2 } from './store'
import { recordCancellation, recordSale } from '../api/sales'
import { recordClose, recordMovement, recordOpen } from '../api/cashRegister'
import { recordAccount } from '../api/financial'

// nome, sku, venda, custo, estoque, mínimo
const CATALOG: [string, string, number, number, number, number][] = [
  ['Arroz tipo 1 5 kg', 'ARZ-005', 27.9, 21.5, 40, 10],
  ['Feijão carioca 1 kg', 'FEI-001', 8.49, 6.2, 55, 15],
  ['Açúcar cristal 1 kg', 'ACU-001', 4.79, 3.4, 38, 10],
  ['Café torrado e moído 500 g', 'CAF-500', 18.9, 13.8, 22, 8],
  ['Óleo de soja 900 ml', 'OLE-900', 7.99, 6.1, 9, 12],
  ['Macarrão espaguete 500 g', 'MAC-500', 4.29, 2.9, 60, 15],
  ['Farinha de mandioca 1 kg', 'FAR-001', 7.5, 5.1, 25, 8],
  ['Leite integral 1 L', 'LEI-001', 5.49, 4.2, 96, 24],
  ['Margarina 500 g', 'MAR-500', 9.9, 7.1, 18, 6],
  ['Biscoito cream cracker 400 g', 'BIS-400', 6.49, 4.4, 30, 10],
  ['Sal refinado 1 kg', 'SAL-001', 2.99, 1.6, 40, 10],
  ['Ovos brancos (dúzia)', 'OVO-012', 12.9, 9.8, 14, 6],
  ['Pão de forma 500 g', 'PAO-500', 9.49, 6.9, 12, 6],
  ['Refrigerante cola 2 L', 'REF-2L', 9.99, 7.2, 48, 12],
  ['Água mineral 1,5 L', 'AGU-15', 2.99, 1.7, 72, 24],
  ['Cerveja lata 350 ml', 'CER-350', 4.49, 3.2, 120, 48],
  ['Detergente 500 ml', 'DET-500', 2.79, 1.8, 45, 12],
  ['Sabão em pó 800 g', 'SAB-800', 12.9, 9.4, 6, 8],
  ['Papel higiênico 12 rolos', 'PAP-012', 19.9, 14.9, 16, 6],
  ['Creme dental 90 g', 'CRE-090', 4.99, 3.1, 28, 10],
  ['Sabonete 85 g', 'SBT-085', 2.49, 1.4, 50, 15],
  ['Água sanitária 1 L', 'SAN-001', 4.29, 2.8, 20, 8],
  ['Achocolatado em pó 400 g', 'ACH-400', 8.99, 6.3, 20, 8],
  ['Molho de tomate 340 g', 'MOL-340', 3.49, 2.2, 36, 12],
  ['Sardinha em lata 125 g', 'SAR-125', 5.99, 4.1, 24, 10],
  ['Milho verde em lata 170 g', 'MIL-170', 4.19, 2.8, 30, 10],
  ['Fubá de milho 500 g', 'FUB-500', 3.29, 2.1, 26, 8],
  ['Biscoito recheado 140 g', 'BRE-140', 3.79, 2.4, 40, 12],
  ['Vinagre de álcool 750 ml', 'VIN-750', 3.19, 1.9, 18, 6],
  ['Esponja de louça (3 un.)', 'ESP-003', 4.59, 2.7, 4, 6],
]

const CATEGORIES: [string, 'income' | 'expense', string][] = [
  ['Vendas', 'income', '#0a845b'],
  ['Aluguel', 'expense', '#dc2626'],
  ['Fornecedores', 'expense', '#d97706'],
  ['Energia', 'expense', '#2563eb'],
  ['Água', 'expense', '#0891b2'],
]

/** Gerador pseudoaleatório determinístico: a demo é igual em toda visita. */
function prng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

function at(daysAgo: number, hour: number, minute = 0) {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(hour, minute, 0, 0)
  return d
}

function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function seedDemo() {
  const state = db()
  const rand = prng(20261128)
  const start = at(30, 8)

  state.products = CATALOG.map(([name, sku, sell, cost, stock, min], i): Product => ({
    id: demoId(),
    companyId: DEMO_COMPANY.id,
    categoryId: null,
    sku,
    barcode: `2${String(100000000000 + i * 7919).slice(-12)}`,
    name,
    description: null,
    costPrice: cost,
    sellPrice: sell,
    // Estoque inicial "comprado" há 30 dias; as vendas do histórico baixam a partir daqui.
    // Itens que devem aparecer com estoque baixo começam abaixo do mínimo e não entram no histórico.
    stockQuantity: stock < min ? stock : stock + 40,
    minStock: min,
    isActive: true,
    createdAt: nowIso(new Date(start.getTime() + i * 60000)),
    updatedAt: nowIso(start),
  }))
  for (const p of state.products) {
    state.stockMovements.push({
      id: demoId(),
      productId: p.id,
      type: 'in',
      quantity: p.stockQuantity,
      reason: 'Estoque inicial (fictício)',
      referenceType: 'initial',
      balanceAfter: p.stockQuantity,
      createdAt: nowIso(start),
    })
  }

  state.financialCategories = CATEGORIES.map(([name, type, color]): FinancialCategory => ({
    id: demoId(),
    companyId: DEMO_COMPANY.id,
    name,
    type,
    color,
    isActive: true,
    createdAt: nowIso(start),
  }))

  const methods: PaymentMethod[] = ['cash', 'cash', 'pix', 'debit_card', 'credit_card', 'pix', 'cash']

  function sell(registerId: string, operator: { id: string; fullName: string }, when: Date) {
    const count = 1 + Math.floor(rand() * 4)
    const picked = new Map<string, number>()
    for (let i = 0; i < count; i++) {
      const p = state.products[Math.floor(rand() * state.products.length)]
      const q = 1 + Math.floor(rand() * 3)
      if (p.stockQuantity - (picked.get(p.id) ?? 0) - q > p.minStock + 2) picked.set(p.id, (picked.get(p.id) ?? 0) + q)
    }
    if (picked.size === 0) return null
    const items = [...picked].map(([productId, quantity]) => {
      const p = state.products.find((x) => x.id === productId)!
      return { productId, productName: p.name, quantity, unitPrice: p.sellPrice, discount: 0, subtotal: round2(p.sellPrice * quantity) }
    })
    const total = round2(items.reduce((s, i) => s + i.subtotal, 0))
    const method = methods[Math.floor(rand() * methods.length)]
    const received = method === 'cash' ? Math.ceil(total / 10) * 10 : undefined
    return recordSale(
      {
        idempotencyKey: demoId(),
        companyId: DEMO_COMPANY.id,
        items,
        payments: [{ method, amount: total, installments: 1, receivedAmount: received, changeAmount: received ? round2(received - total) : 0 }],
        operatorId: operator.id,
        operatorName: operator.fullName,
        cashRegisterId: registerId,
        discount: 0,
        additionalExpenses: 0,
      },
      when
    )
  }

  // ---- 6 dias anteriores: caixa da operadora fictícia, aberto e fechado ----
  for (let day = 6; day >= 1; day--) {
    const reg = recordOpen({ operatorId: DEMO_OPERATOR_HISTORY.id, operatorName: DEMO_OPERATOR_HISTORY.fullName, initialAmount: 150 }, at(day, 7, 30))
    const n = 9 + Math.floor(rand() * 8)
    let lastSale = null
    for (let i = 0; i < n; i++) lastSale = sell(reg.id, DEMO_OPERATOR_HISTORY, at(day, 8 + Math.floor((i * 11) / n), Math.floor(rand() * 59))) ?? lastSale
    if (day === 3 && lastSale) recordCancellation(lastSale.id, 'Cliente desistiu da compra (exemplo)', at(day, 19, 5))
    if (day % 2 === 0) {
      recordMovement('withdrawal', { cashRegisterId: reg.id, operatorId: DEMO_OPERATOR_HISTORY.id, amount: 300, description: 'Depósito no banco (exemplo)' }, at(day, 15))
    }
    const closing = state.cashRegisters.find((r) => r.id === reg.id)!
    // Fechamento conferido; em um dia, diferença de R$ 2,00 para mostrar a conferência.
    const counted = round2(closing.initialAmount + closing.totalSales + closing.totalDeposits - closing.totalWithdrawals - (day === 2 ? 2 : 0))
    recordClose(reg.id, counted, day === 2 ? 'Diferença de troco (exemplo)' : undefined, at(day, 19, 30))
  }

  // ---- Hoje: caixa do visitante já aberto, com algumas vendas ----
  const now = new Date()
  const openedAt = new Date(now.getTime() - 3 * 3600_000)
  const today = recordOpen({ operatorId: DEMO_USER.id, operatorName: DEMO_USER.fullName, initialAmount: 150, notes: 'Fundo de troco (exemplo)' }, openedAt)
  for (let i = 0; i < 6; i++) sell(today.id, DEMO_USER, new Date(openedAt.getTime() + (i + 1) * 25 * 60_000))
  recordMovement('deposit', { cashRegisterId: today.id, operatorId: DEMO_USER.id, amount: 50, description: 'Reforço de troco (exemplo)' }, new Date(openedAt.getTime() + 60 * 60_000))

  // ---- Financeiro: contas fictícias. Vencidas continuam "pendentes", como no app. ----
  const cat = (name: string) => name
  recordAccount({ type: 'payable', description: 'Aluguel do ponto (exemplo)', amount: 2200, dueDate: isoDate(at(-5, 12)), category: cat('Aluguel') }, at(10, 9))
  recordAccount({ type: 'payable', description: 'Distribuidora de bebidas (exemplo)', amount: 1340.5, dueDate: isoDate(at(2, 12)), category: cat('Fornecedores') }, at(12, 9))
  recordAccount({ type: 'payable', description: 'Atacado de mercearia (exemplo)', amount: 2875.3, dueDate: isoDate(at(-12, 12)), category: cat('Fornecedores') }, at(4, 9))
  recordAccount({ type: 'payable', description: 'Conta de água (exemplo)', amount: 138.4, dueDate: isoDate(at(-9, 12)), category: cat('Água') }, at(3, 9))
  const energia = recordAccount({ type: 'payable', description: 'Conta de energia (exemplo)', amount: 486.32, dueDate: isoDate(at(6, 12)), category: cat('Energia') }, at(15, 9))
  energia.status = 'paid'
  energia.paidAmount = energia.amount
  energia.paidAt = nowIso(at(7, 10))
  recordAccount({ type: 'receivable', description: 'Venda a prazo — cliente fictício', amount: 186.7, dueDate: isoDate(at(-7, 12)), category: cat('Vendas') }, at(5, 9))
}

registerSeeder(seedDemo)

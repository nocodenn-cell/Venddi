// Demonstração: mesma interface de src/lib/api/products.ts, dados só em memória.
import { z } from 'zod'
import type * as Real from '@/lib/api/products'
import { DEMO_COMPANY } from '../data/identity'
import { db, demoId, latency, nowIso } from '../data/store'

// Cópia do schema real (src/lib/api/products.ts). Paridade garantida por teste (demo/__tests__).
export const productSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  sku: z.string().min(1, 'SKU é obrigatório'),
  barcode: z.string().optional(),
  description: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  costPrice: z.number().min(0, 'Preço de custo deve ser >= 0'),
  sellPrice: z.number().min(0.01, 'Preço de venda deve ser > 0'),
  stockQuantity: z.number().int().min(0, 'Estoque deve ser >= 0'),
  minStock: z.number().int().min(0, 'Estoque mínimo deve ser >= 0'),
  isActive: z.boolean().default(true),
})

export type ProductInput = Real.ProductInput
export type Product = Real.Product
export type ProductFilters = Real.ProductFilters
export type PaginationParams = Real.PaginationParams
export type PaginatedResponse<T> = Real.PaginatedResponse<T>

const sortRecent = (a: Product, b: Product) => b.createdAt.localeCompare(a.createdAt)

export const getProducts: typeof Real.getProducts = async (filters = {}, pagination = { page: 1, pageSize: 20 }) => {
  await latency()
  let list = [...db().products].sort(sortRecent)
  if (filters.search) {
    const s = filters.search.toLowerCase()
    list = list.filter(
      (p) => p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s) || (p.barcode ?? '').toLowerCase().includes(s)
    )
  }
  if (filters.categoryId) list = list.filter((p) => p.categoryId === filters.categoryId)
  if (filters.isActive !== undefined) list = list.filter((p) => p.isActive === filters.isActive)
  if (filters.lowStock) list = list.filter((p) => p.stockQuantity <= p.minStock)
  const start = (pagination.page - 1) * pagination.pageSize
  return {
    data: list.slice(start, start + pagination.pageSize).map((p) => ({ ...p })),
    total: list.length,
    page: pagination.page,
    pageSize: pagination.pageSize,
    totalPages: Math.ceil(list.length / pagination.pageSize),
  }
}

export const getProduct: typeof Real.getProduct = async (id) => {
  await latency(80)
  const p = db().products.find((x) => x.id === id)
  return p ? { ...p } : null
}

export const createProduct: typeof Real.createProduct = async (input) => {
  await latency()
  const data = productSchema.parse(input)
  const now = nowIso()
  const product: Product = {
    id: demoId(),
    companyId: DEMO_COMPANY.id,
    categoryId: data.categoryId ?? null,
    sku: data.sku,
    barcode: data.barcode || null,
    name: data.name,
    description: data.description || null,
    costPrice: data.costPrice,
    sellPrice: data.sellPrice,
    stockQuantity: data.stockQuantity,
    minStock: data.minStock,
    isActive: data.isActive,
    createdAt: now,
    updatedAt: now,
  }
  db().products.push(product)
  return { ...product }
}

export const updateProduct: typeof Real.updateProduct = async (id, input) => {
  await latency()
  const p = db().products.find((x) => x.id === id)
  if (!p) throw new Error('Erro ao atualizar produto')
  Object.assign(p, {
    ...(input.name !== undefined && { name: input.name }),
    ...(input.sku !== undefined && { sku: input.sku }),
    ...(input.barcode !== undefined && { barcode: input.barcode || null }),
    ...(input.description !== undefined && { description: input.description || null }),
    ...(input.categoryId !== undefined && { categoryId: input.categoryId ?? null }),
    ...(input.costPrice !== undefined && { costPrice: input.costPrice }),
    ...(input.sellPrice !== undefined && { sellPrice: input.sellPrice }),
    ...(input.stockQuantity !== undefined && { stockQuantity: input.stockQuantity }),
    ...(input.minStock !== undefined && { minStock: input.minStock }),
    ...(input.isActive !== undefined && { isActive: input.isActive }),
    updatedAt: nowIso(),
  })
  return { ...p }
}

/** Igual ao app: "excluir" desativa o produto. */
export const deleteProduct: typeof Real.deleteProduct = async (id) => {
  await latency()
  const p = db().products.find((x) => x.id === id)
  if (!p) throw new Error('Erro ao excluir produto')
  p.isActive = false
  p.updatedAt = nowIso()
}

export const activateProduct: typeof Real.activateProduct = (id) => updateProduct(id, { isActive: true })
export const deactivateProduct: typeof Real.deactivateProduct = (id) => updateProduct(id, { isActive: false })

/** Espelha a RPC registrar_entrada_estoque: quantidade > 0, soma ao saldo e grava o movimento. */
export const registerStockEntry: typeof Real.registerStockEntry = async ({ productId, quantity, reason }) => {
  await latency()
  if (!Number.isInteger(quantity) || quantity <= 0) throw new Error('A quantidade de entrada deve ser maior que zero')
  const p = db().products.find((x) => x.id === productId)
  if (!p) throw new Error('Produto não encontrado nesta empresa')
  p.stockQuantity += quantity
  p.updatedAt = nowIso()
  db().stockMovements.push({
    id: demoId(),
    productId,
    type: 'in',
    quantity,
    reason: reason?.trim() || 'Entrada de estoque',
    referenceType: 'stock_entry',
    balanceAfter: p.stockQuantity,
    createdAt: nowIso(),
  })
  return { newBalance: p.stockQuantity }
}

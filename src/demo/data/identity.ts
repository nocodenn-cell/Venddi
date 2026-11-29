import type { Company, User } from '@/lib/schemas'

// Identidades 100% fictícias. O CNPJ usa o formato válido do schema, mas é um número de exemplo.
export const DEMO_COMPANY: Company = {
  id: '00000000-0000-4000-8000-00000000d001',
  name: 'Mercadinho Bom Preço (fictício)',
  tradeName: 'Mercadinho Bom Preço',
  cnpj: '00.000.000/0001-00',
  plan: 'starter',
  isActive: true,
  createdAt: '2026-01-01T12:00:00.000Z',
  updatedAt: '2026-01-01T12:00:00.000Z',
}

export const DEMO_USER: User = {
  id: '00000000-0000-4000-8000-00000000d101',
  companyId: DEMO_COMPANY.id,
  email: 'demonstracao@exemplo.invalid',
  fullName: 'Visitante (demonstração)',
  role: 'owner',
  isActive: true,
  createdAt: '2026-01-01T12:00:00.000Z',
  updatedAt: '2026-01-01T12:00:00.000Z',
}

/** Operadora fictícia usada só no histórico de dias anteriores. */
export const DEMO_OPERATOR_HISTORY = {
  id: '00000000-0000-4000-8000-00000000d102',
  fullName: 'Ana (operadora fictícia)',
}

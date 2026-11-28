// Demonstração: substitui src/lib/store/auth.ts no build da demo.
// Mesma interface (as telas reais usam useAuthStore), mas:
// - SEM persist: não lê nem grava "venddi-auth" no localStorage. O visitante da demo
//   nunca aparece como logado no app real (/app), que usa essa chave.
// - Usuário e loja fictícios já "entrados"; login/cadastro reais ficam indisponíveis.
import { create } from 'zustand'
import type { Company, User } from '@/lib/schemas'
import { hasPermission } from '@/lib/schemas'
import { DEMO_COMPANY, DEMO_USER } from '../data/identity'

interface AuthState {
  user: User | null
  company: Company | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  register: (data: { fullName: string; email: string; password: string; companyName: string; cnpj: string }) => Promise<boolean>
  switchCompany: (company: Company) => void
  checkPermission: (permission: string) => boolean
}

/** Ação de "Sair" na demo (definida pelo app da demo: reinicia e volta ao início). */
let onDemoExit: () => void = () => {}
export function setDemoExitHandler(fn: () => void) {
  onDemoExit = fn
}

export const useAuthStore = create<AuthState>()((_set, get) => ({
  user: DEMO_USER,
  company: DEMO_COMPANY,
  isAuthenticated: true,
  isLoading: false,
  login: async () => {
    throw new Error('A demonstração não usa contas.')
  },
  logout: async () => {
    onDemoExit()
  },
  register: async () => {
    throw new Error('A demonstração não usa contas.')
  },
  switchCompany: () => {},
  checkPermission: (permission: string) => {
    const { user } = get()
    return !!user && hasPermission(user.role, permission)
  },
}))

export function getCurrentCompanyId(): string {
  return DEMO_COMPANY.id
}

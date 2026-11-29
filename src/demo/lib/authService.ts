// Demonstração: substitui src/lib/services/auth.ts. Nenhuma autenticação real acontece.
import type * as Real from '@/lib/services/auth'

export type SignUpData = Real.SignUpData
export type AuthResponse = Real.AuthResponse

const unavailable = 'A demonstração não usa contas. Para entrar no sistema, use o login do Venddi.'

export const signUp: typeof Real.signUp = async () => ({ user: null, company: null, error: unavailable }) as Real.AuthResponse
export const signIn: typeof Real.signIn = async () => ({ user: null, company: null, error: unavailable }) as Real.AuthResponse
export const signOut: typeof Real.signOut = async () => ({ error: null })
export const resetPassword: typeof Real.resetPassword = async () => ({ error: unavailable })
export const getSession: typeof Real.getSession = (async () => null) as unknown as typeof Real.getSession
export const getCurrentAuthUser: typeof Real.getCurrentAuthUser = (async () => null) as unknown as typeof Real.getCurrentAuthUser

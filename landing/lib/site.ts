export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://venddipdv.com').replace(/\/$/, '')
export const APP_URL = SITE_URL // PDV continua no app atual
// WhatsApp comercial oficial (informado pelo responsável em 2026-11-28). A env, se definida, tem prioridade.
const WA = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '5581988659993').replace(/\D/g, '')
export function waLink(msg: string): string | null {
  return /^\d{10,15}$/.test(WA) ? `https://wa.me/${WA}?text=${encodeURIComponent(msg)}` : null
}
export const KEYWORDS = ['sistema PDV', 'PDV para loja', 'frente de caixa', 'sistema PDV Camaragibe', 'PDV Recife', 'frente de caixa Pernambuco', 'PDV PE']

// Navegação principal do site (mesma ordem em todas as páginas).
export const NAV = [
  { href: '/', label: 'Início' },
  { href: '/#funcionalidades', label: 'Funcionalidades' },
  { href: '/demonstracao', label: 'Demonstração' },
  { href: '/mercadinhos/', label: 'Mercadinhos' },
  { href: '/supermercados/', label: 'Supermercados' },
  { href: '/#planos', label: 'Planos' },
  { href: '/contato/', label: 'Contato' },
] as const

// Mensagens pré-preenchidas do WhatsApp por contexto (sem dados pessoais do visitante).
export const WA_MESSAGES = {
  geral: 'Olá! Vim pelo site do Venddi e quero saber mais sobre o sistema para a minha loja.',
  mercadinho: 'Olá! Tenho um mercadinho e quero agendar uma demonstração do Venddi.',
  supermercado: 'Olá! Tenho um supermercado e quero agendar uma demonstração do Venddi.',
  contato: 'Olá! Quero agendar uma demonstração personalizada do Venddi.',
} as const
export type WaContext = keyof typeof WA_MESSAGES

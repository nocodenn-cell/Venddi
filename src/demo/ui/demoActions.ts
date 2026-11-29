import { resetDemoState } from '../data/store'

export const DEMO_BASE = '/demonstracao'
// WhatsApp comercial oficial do Venddi (o mesmo da landing).
export const WHATSAPP_NUMBER = '5581988659993'

export function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export const DEMO_WHATSAPP_MESSAGE =
  'Olá! Estou usando a demonstração do Venddi e quero agendar uma demonstração personalizada para a minha loja.'

/** Reinicia os dados fictícios e volta ao início da demonstração (recarga completa = memória limpa). */
export function restartDemo() {
  resetDemoState()
  window.location.assign(`${DEMO_BASE}/app/inicio`)
}

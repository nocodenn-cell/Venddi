import { MessageCircle } from 'lucide-react'
import { WA_MESSAGES, waLink, type WaContext } from '@/lib/site'

/**
 * Botão fixo de WhatsApp (todas as páginas). Entrada única e discreta via CSS (.wa-fab),
 * sem animação em loop; com reduced-motion aparece direto.
 */
export default function WhatsAppButton({ context = 'geral' }: { context?: WaContext }) {
  const href = waLink(WA_MESSAGES[context])
  if (!href) return null
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com o Venddi no WhatsApp (abre em nova aba)"
      className="wa-fab btn fixed bottom-4 right-4 z-40 h-14 gap-2 rounded-full bg-brand-600 px-5 text-white shadow-xl ring-1 ring-black/5 hover:bg-brand-700 sm:bottom-6 sm:right-6"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  )
}

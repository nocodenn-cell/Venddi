import { useState } from 'react'
import { FlaskConical, MessageCircle, RotateCcw, ArrowLeft } from 'lucide-react'
import { Modal, Button } from '@/components/ui'
import { DEMO_WHATSAPP_MESSAGE, restartDemo, whatsappLink } from './demoActions'

/** Faixa fixa: deixa claro, em toda tela, que é demonstração com dados fictícios. */
export function DemoBanner() {
  const [confirming, setConfirming] = useState(false)

  return (
    <>
      <div role="region" aria-label="Aviso de demonstração" className="sticky top-0 z-[45] border-b border-amber-200 bg-amber-50 text-amber-950">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-sm sm:px-6">
          <p className="flex min-w-0 flex-1 items-center gap-2 font-medium">
            <FlaskConical className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span className="hidden sm:inline">
              <strong>Demonstração</strong> com dados fictícios. Nada é salvo, cobrado ou emitido.
            </span>
            <span className="sm:hidden">
              <strong>Demonstração</strong> · dados fictícios
            </span>
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 font-semibold text-amber-900 hover:bg-amber-100"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reiniciar
            </button>
            <a
              href={whatsappLink(DEMO_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-600 px-3 font-semibold text-white hover:bg-brand-700"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Quero uma demonstração</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>
            <a href="/" className="pressable hidden h-8 items-center gap-1.5 rounded-lg px-2.5 font-semibold text-amber-900 hover:bg-amber-100 md:inline-flex">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar ao site
            </a>
          </div>
        </div>
      </div>

      <Modal
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        title="Reiniciar a demonstração?"
        description="Vendas, caixa, estoque e contas voltam aos dados fictícios iniciais."
        size="sm"
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirming(false)}>Cancelar</Button>
          <Button onClick={restartDemo}>Reiniciar</Button>
        </div>
      </Modal>
    </>
  )
}

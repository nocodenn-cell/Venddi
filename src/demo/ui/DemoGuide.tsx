import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Check, Compass, X } from 'lucide-react'
import { cn } from '@/lib/utils'

// Roteiro curto pelas telas reais. Só aponta ações que o app permite.
const STEPS = [
  { path: '/app/pdv', title: 'Faça uma venda', text: 'Clique em "Abrir PDV", busque um produto ou toque na grade e finalize em dinheiro, cartão ou PIX.' },
  { path: '/app/vendas', title: 'Veja a venda registrada', text: 'Ela aparece no histórico. Se quiser, cancele informando o motivo.' },
  { path: '/app/caixas', title: 'Confira o caixa', text: 'O saldo esperado já inclui a venda em dinheiro. Registre uma sangria ou um suprimento.' },
  { path: '/app/produtos', title: 'Estoque em dia', text: 'O estoque baixou com a venda. Registre uma entrada nos itens marcados como baixo.' },
  { path: '/app/fechamentos', title: 'Feche o dia', text: 'Compare o valor contado com o esperado e veja as vendas por forma de pagamento.' },
] as const

/**
 * Roteiro guiado da demonstração. Fica no topo do conteúdo (não flutua, para não cobrir
 * a barra de "Finalizar" do PDV no celular) e acompanha a página atual.
 * Sem animação ao trocar de passo: é navegação repetida; só a primeira aparição entra suave.
 */
export function DemoGuide() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(true)
  const [visited, setVisited] = useState<Set<string>>(() => new Set())

  const current = STEPS.findIndex((s) => pathname.startsWith(s.path))

  useEffect(() => {
    if (current >= 0) setVisited((v) => (v.has(STEPS[current].path) ? v : new Set(v).add(STEPS[current].path)))
  }, [current])

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="pressable mb-4 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
      >
        <Compass className="h-4 w-4 text-brand-600" aria-hidden="true" />
        Mostrar roteiro
      </button>
    )
  }

  const step = current >= 0 ? current : -1
  const next = step + 1 < STEPS.length ? STEPS[step + 1] : null
  const done = visited.size === STEPS.length

  return (
    <section aria-label="Roteiro da demonstração" className="enter-modal mb-5 rounded-2xl border border-brand-200 bg-brand-50/60 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Compass className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
        <div className="min-w-0 flex-1" aria-live="polite">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-800">
            {step >= 0 ? `Roteiro · passo ${step + 1} de ${STEPS.length}` : 'Roteiro da demonstração'}
          </p>
          <p className="mt-1 font-semibold text-gray-900">
            {step >= 0 ? STEPS[step].title : done ? 'Você passou por todo o roteiro' : 'Experimente o dia de uma loja em 5 passos'}
          </p>
          <p className="mt-0.5 text-sm text-gray-700">
            {step >= 0
              ? STEPS[step].text
              : done
                ? 'Use "Reiniciar" na faixa amarela para começar de novo, ou fale com a gente pelo WhatsApp.'
                : 'Comece pela venda no PDV. Os dados são fictícios e voltam ao início quando você reinicia.'}
          </p>

          <ol className="mt-3 flex flex-wrap gap-1.5" aria-label="Passos">
            {STEPS.map((s, i) => (
              <li key={s.path}>
                <Link
                  to={s.path}
                  aria-current={i === step ? 'step' : undefined}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset transition-colors duration-150',
                    i === step
                      ? 'bg-brand-600 text-white ring-brand-600'
                      : visited.has(s.path)
                        ? 'bg-white text-brand-800 ring-brand-200 hover:bg-brand-50'
                        : 'bg-white text-gray-600 ring-gray-200 hover:bg-gray-50'
                  )}
                >
                  {visited.has(s.path) && i !== step && <Check className="h-3 w-3" aria-hidden="true" />}
                  {i + 1}. {s.title}
                </Link>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center">
          {(step === -1 ? STEPS[0] : next) && (
            <Link
              to={(step === -1 ? STEPS[0] : next)!.path}
              className="pressable hidden h-9 items-center gap-1.5 rounded-lg bg-brand-600 px-3 text-sm font-semibold text-white hover:bg-brand-700 sm:inline-flex"
            >
              {step === -1 ? 'Começar' : 'Próximo passo'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Ocultar roteiro"
            className="pressable inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-white hover:text-gray-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}

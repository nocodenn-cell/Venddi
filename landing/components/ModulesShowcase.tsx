'use client'

import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Check, ShoppingCart, Package, Receipt, Wallet } from 'lucide-react'
import { modulos, type ModuleKey } from '@/lib/content'
import { CaixaScreen, EstoqueScreen, FinanceiroScreen, VendasScreen } from './Screens'

gsap.registerPlugin(useGSAP)

const icons = { pdv: ShoppingCart, estoque: Package, vendas: Receipt, financeiro: Wallet } as const
const screens = { pdv: CaixaScreen, estoque: EstoqueScreen, vendas: VendasScreen, financeiro: FinanceiroScreen } as const

/**
 * Abas acessíveis (padrão WAI-ARIA: setas, Home/End, foco itinerante).
 * Troca de aba: crossfade curto (240ms, ease-out) só em opacity/transform,
 * interrompível (overwrite) e desligado com prefers-reduced-motion.
 */
export default function ModulesShowcase() {
  const [active, setActive] = useState<ModuleKey>('pdv')
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([])
  const scope = useRef<HTMLDivElement>(null)
  const first = useRef(true)

  useGSAP(
    () => {
      if (first.current) {
        first.current = false
        return
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const panel = scope.current?.querySelector<HTMLElement>(`#painel-${active}`)
      if (!panel) return
      const [copy, screen] = [panel.querySelector('[data-copy]'), panel.querySelector('[data-screen]')]
      gsap.fromTo(copy, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.24, ease: 'power2.out', overwrite: true })
      gsap.fromTo(screen, { autoAlpha: 0, y: 12, scale: 0.99 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out', delay: 0.04, overwrite: true })
    },
    { dependencies: [active], scope }
  )

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    const last = modulos.length - 1
    const next =
      e.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
      : e.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null
    if (next === null) return
    e.preventDefault()
    setActive(modulos[next].key)
    tabsRef.current[next]?.focus()
  }

  return (
    <div ref={scope}>
      <div
        role="tablist"
        aria-label="Módulos do Venddi"
        className="mx-auto grid w-full max-w-2xl grid-cols-2 gap-1 rounded-2xl bg-gray-100 p-1.5 ring-1 ring-gray-200 sm:flex"
      >
        {modulos.map((m, i) => {
          const Icon = icons[m.key]
          const selected = m.key === active
          return (
            <button
              key={m.key}
              ref={(el) => { tabsRef.current[i] = el }}
              id={`aba-${m.key}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`painel-${m.key}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(m.key)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`btn h-11 flex-1 shrink-0 px-4 text-sm ${
                selected ? 'bg-white text-gray-900 shadow-sm ring-1 ring-gray-200' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Icon className={`h-4 w-4 ${selected ? 'text-brand-600' : 'text-gray-500'}`} aria-hidden="true" />
              {m.tab}
            </button>
          )
        })}
      </div>

      {modulos.map((m) => {
        const Screen = screens[m.key]
        return (
          <div
            key={m.key}
            id={`painel-${m.key}`}
            role="tabpanel"
            aria-labelledby={`aba-${m.key}`}
            hidden={m.key !== active}
            tabIndex={0}
            className="mt-10 grid grid-cols-1 items-center gap-10 rounded-2xl focus-visible:outline-offset-8 lg:mt-14 lg:grid-cols-2 lg:gap-16"
          >
            <div data-copy>
              <h3 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">{m.titulo}</h3>
              <p className="mt-4 text-base leading-relaxed text-gray-600 sm:text-lg">{m.resumo}</p>
              <ul className="mt-6 space-y-3">
                {m.itens.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-gray-800">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 ring-1 ring-brand-200" aria-hidden="true">
                      <Check className="h-3 w-3 text-brand-700" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div data-screen className="mx-auto w-full max-w-md lg:max-w-none">
              <Screen />
            </div>
          </div>
        )
      })}
    </div>
  )
}

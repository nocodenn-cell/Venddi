'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/**
 * Coreografia da landing (skills gsap-react, gsap-scrolltrigger, gsap-timeline, choreograph):
 * - Hero: uma timeline curta, ordem por importância (título → apoio → CTAs), passos que encolhem.
 * - Seções: ScrollTrigger.batch, uma vez só (once), stagger com intervalos decrescentes.
 * - "Um dia de loja": linha de progresso ligada à rolagem (scrub), só transform.
 * - prefers-reduced-motion: nada se move; o conteúdo aparece direto.
 * Tudo dentro do contexto do useGSAP: revertido e limpo ao desmontar.
 */
export default function LandingMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const html = document.documentElement
      const scope = root.current
      if (!scope) return

      // Estado visual do cabeçalho (não é movimento; vale também com reduced-motion).
      const header = scope.querySelector('.site-header')
      if (header) {
        ScrollTrigger.create({
          start: 'top -8',
          end: 'max',
          toggleClass: { targets: header, className: 'is-scrolled' },
        })
      }

      const mm = gsap.matchMedia(scope)

      mm.add('(prefers-reduced-motion: reduce)', () => {
        html.classList.add('motion-ready')
      })

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const hero = gsap.utils.toArray<HTMLElement>('[data-hero]', scope)
        const reveal = gsap.utils.toArray<HTMLElement>('[data-reveal]', scope)
        const visual = scope.querySelector<HTMLElement>('[data-hero="visual"]')
        const rows = gsap.utils.toArray<HTMLElement>('[data-scan-row]', scope)
        const total = scope.querySelector<HTMLElement>('[data-scan-total]')

        // Estados iniciais inline primeiro; só então liberamos o CSS de pré-carregamento.
        gsap.set(hero.filter((el) => el !== visual), { autoAlpha: 0, y: 14 })
        if (visual) gsap.set(visual, { autoAlpha: 0, y: 24, scale: 0.985 })
        gsap.set(rows, { autoAlpha: 0, x: -10 })
        if (total) gsap.set(total, { autoAlpha: 0 })
        gsap.set(reveal, { autoAlpha: 0, y: 18 })
        html.classList.add('motion-ready')

        // ---- Hero ----
        const at = (step: string) => hero.filter((el) => el.dataset.hero === step)
        const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.6 } })
        tl.to(at('0'), { autoAlpha: 1, y: 0 }, 0)
          .to(at('1'), { autoAlpha: 1, y: 0 }, 0.1)
          .to(at('2'), { autoAlpha: 1, y: 0 }, 0.18)
          .to(at('3'), { autoAlpha: 1, y: 0, duration: 0.5 }, 0.24)
        if (visual) tl.to(visual, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8 }, 0.12)
        // Explicação: os itens "passam no leitor" um a um e o total aparece por último.
        if (rows.length) {
          tl.to(rows, { autoAlpha: 1, x: 0, duration: 0.4, stagger: { amount: 0.32, ease: 'power1.out' } }, 0.55)
        }
        if (total) tl.to(total, { autoAlpha: 1, duration: 0.35 }, '>-0.1')

        // ---- Entradas por seção ----
        ScrollTrigger.batch(reveal, {
          start: 'top 88%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.6,
              ease: 'power3.out',
              overwrite: true,
              clearProps: 'transform',
              stagger: { amount: Math.min(0.3, 0.08 * (batch.length - 1)), ease: 'power2.out' },
            }),
        })

        // ---- Linha do "dia de loja" ----
        const flow = scope.querySelector<HTMLElement>('[data-flow]')
        const line = scope.querySelector<HTMLElement>('[data-flow-line]')
        if (flow && line) {
          flow.classList.add('flow-armed')
          gsap.fromTo(
            line,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              transformOrigin: 'top center',
              scrollTrigger: { trigger: flow, start: 'top 70%', end: 'bottom 65%', scrub: 0.5 },
            }
          )
          gsap.utils.toArray<HTMLElement>('[data-flow-step]', flow).forEach((step) => {
            ScrollTrigger.create({
              trigger: step,
              start: 'top 68%',
              // Fica ativa depois de alcançada; só volta a neutra ao rolar de volta para cima.
              onEnter: () => step.classList.add('is-active'),
              onLeaveBack: () => step.classList.remove('is-active'),
            })
          })
          return () => {
            flow.classList.remove('flow-armed')
            flow.querySelectorAll('.is-active').forEach((el) => el.classList.remove('is-active'))
          }
        }
      })

      return () => mm.revert()
    },
    { scope: root }
  )

  return <div ref={root}>{children}</div>
}

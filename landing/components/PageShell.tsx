import LandingMotion from './LandingMotion'
import SiteHeader from './SiteHeader'
import SiteFooter from './SiteFooter'
import WhatsAppButton from './WhatsAppButton'
import type { WaContext } from '@/lib/site'

/** Moldura das páginas internas do site: mesmo cabeçalho, rodapé, WhatsApp fixo e motion da home. */
export default function PageShell({ children, whatsapp = 'geral' }: { children: React.ReactNode; whatsapp?: WaContext }) {
  return (
    <>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-gray-900 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Pular para o conteúdo
      </a>
      <LandingMotion>
        <SiteHeader />
        <main id="conteudo">{children}</main>
        <SiteFooter />
        <WhatsAppButton context={whatsapp} />
      </LandingMotion>
    </>
  )
}

/** Cabeçalho de página interna (entra com o hero da timeline do GSAP). */
export function PageHero({ eyebrow, title, text, children }: { eyebrow: string; title: string; text: string; children?: React.ReactNode }) {
  return (
    <section className="border-b border-gray-200/70 bg-gray-50">
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <p data-hero="0" className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-700">{eyebrow}</p>
        <h1 data-hero="0" className="mt-3 text-4xl font-bold leading-tight tracking-tight text-gray-950 sm:text-5xl">{title}</h1>
        <p data-hero="1" className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-gray-600">{text}</p>
        {children && <div data-hero="2" className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">{children}</div>}
      </div>
    </section>
  )
}

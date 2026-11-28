import LeadForm from './LeadForm'
import LandingMotion from '@/components/LandingMotion'
import SiteHeader from '@/components/SiteHeader'
import ModulesShowcase from '@/components/ModulesShowcase'
import { PdvScreen } from '@/components/Screens'
import { btn } from '@/components/Button'
import SiteFooter from '@/components/SiteFooter'
import WhatsAppButton from '@/components/WhatsAppButton'
import { SITE_URL } from '@/lib/site'
import { confianca, dores, faq, passos, planos } from '@/lib/content'
import { ArrowRight, Check, Globe, KeyRound, MousePointerClick, Plus, RotateCcw, ScanBarcode, ShieldCheck, ShoppingBasket, Store, UserPlus, Warehouse, X } from 'lucide-react'

const jsonLd = {
  '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Venddi',
  applicationCategory: 'BusinessApplication', operatingSystem: 'Web', url: SITE_URL, inLanguage: 'pt-BR',
  description: 'Sistema PDV e frente de caixa para loja em Camaragibe, Recife e Pernambuco.',
  areaServed: ['Camaragibe', 'Recife', 'Pernambuco', 'Brasil'],
  offers: planos.map(([name, price]) => ({ '@type': 'Offer', name, price, priceCurrency: 'BRL' })),
}

const confiancaIcons = [KeyRound, Store, UserPlus, Globe]

function SectionHeading({ eyebrow, title, text, id }: { eyebrow: string; title: string; text?: string; id: string }) {
  return (
    <div data-reveal className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-700">{eyebrow}</p>
      <h2 id={id} className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-lg leading-relaxed text-gray-600">{text}</p>}
    </div>
  )
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-gray-900 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white">
        Pular para o conteúdo
      </a>

      <LandingMotion>
        <SiteHeader />

        <main id="conteudo">
          {/* ---------------- Hero ---------------- */}
          <section id="inicio" aria-labelledby="hero-title" className="relative overflow-hidden border-b border-gray-200/70 bg-gray-50">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgb(20 26 29 / 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgb(20 26 29 / 0.045) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />
            <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16 lg:px-8 lg:py-28">
              <div>
                <p data-hero="0" className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold text-gray-700 shadow-sm ring-1 ring-gray-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                  PDV e gestão para mercadinhos e supermercados
                </p>
                <h1 id="hero-title" data-hero="0" className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-gray-950 sm:text-5xl lg:text-[56px]">
                  Caixa rápido, estoque em dia e as contas da loja <span className="text-brand-700">sob controle.</span>
                </h1>
                <p data-hero="1" className="mt-6 max-w-xl text-lg leading-relaxed text-gray-600">
                  O Venddi junta frente de caixa, estoque, vendas e financeiro em um sistema só, direto no navegador.
                  Feito para a rotina de mercadinhos, mercearias e lojas de bairro.
                </p>
                <div data-hero="2" className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a href="/demonstracao" className={btn({ size: 'lg' })}>
                    Experimentar agora, sem cadastro
                    <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
                  </a>
                  <a href="#teste" className={btn({ variant: 'outline', size: 'lg' })}>Pedir teste grátis de 15 dias</a>
                </div>
                <ul data-hero="3" className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
                  {['Sem cartão de crédito', 'Roda no navegador', 'Leitor de código de barras'].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-brand-600" strokeWidth={2.5} aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              <div data-hero="visual" className="mx-auto w-full max-w-md lg:max-w-[460px]">
                <PdvScreen />
              </div>
            </div>
          </section>

          {/* ---------------- Dores → soluções ---------------- */}
          <section aria-labelledby="dores-title" className="py-20 sm:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <SectionHeading
                id="dores-title"
                eyebrow="A rotina do balcão"
                title="Isso acontece na sua loja?"
                text="Problemas comuns do dia a dia do varejo — e o que o Venddi faz em cada um deles."
              />
              <ul className="mt-14 grid gap-4 md:grid-cols-2">
                {dores.map(({ dor, solucao }) => (
                  <li key={dor} data-reveal className="lift rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <p className="flex gap-3 text-[15px] font-medium text-gray-500">
                      <X className="mt-0.5 h-5 w-5 shrink-0 text-red-600/80" aria-hidden="true" />
                      <span><span className="sr-only">Problema: </span>{dor}</span>
                    </p>
                    <p className="mt-4 flex gap-3 border-t border-gray-100 pt-4 text-[15px] font-semibold leading-relaxed text-gray-900">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" strokeWidth={2.5} aria-hidden="true" />
                      <span><span className="sr-only">Com o Venddi: </span>{solucao}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* ---------------- Módulos ---------------- */}
          <section id="funcionalidades" aria-labelledby="modulos-title" className="border-y border-gray-200/70 bg-gray-50 py-20 sm:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <SectionHeading
                id="modulos-title"
                eyebrow="Funcionalidades"
                title="Do caixa ao financeiro, no mesmo sistema"
                text="Conheça o que cada parte do Venddi faz hoje. Sem promessa de recurso que ainda não existe."
              />
              <div data-reveal className="mt-12">
                <ModulesShowcase />
              </div>
            </div>
          </section>

          {/* ---------------- Demonstração ---------------- */}
          <section id="demonstracao" aria-labelledby="demo-title" className="py-20 sm:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div data-reveal className="grid items-center gap-10 overflow-hidden rounded-3xl bg-gray-950 p-8 text-white sm:p-12 lg:grid-cols-[1.1fr_0.9fr]">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-300">Demonstração</p>
                  <h2 id="demo-title" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Use o Venddi agora, sem cadastro</h2>
                  <p className="mt-4 text-lg leading-relaxed text-white/75">
                    Abra as telas reais do sistema com um mercadinho fictício: venda no PDV, feche o caixa, dê entrada no estoque e
                    cancele uma venda. Nada é salvo, cobrado ou emitido.
                  </p>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <a href="/demonstracao" className={btn({ size: 'lg' })}>
                      Abrir a demonstração
                      <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
                    </a>
                    <a href="/contato/" className={btn({ size: 'lg', className: 'bg-white/10 text-white shadow-none ring-1 ring-inset ring-white/25 hover:bg-white/15' })}>
                      Prefiro uma demonstração guiada
                    </a>
                  </div>
                </div>
                <ul className="grid gap-3 text-[15px]">
                  {[
                    [MousePointerClick, 'Telas reais do sistema', 'PDV, caixa, produtos, vendas, fechamento e financeiro.'],
                    [ShoppingBasket, 'Dados fictícios de um mercadinho', 'Produtos, vendas e contas de exemplo, identificados como tal.'],
                    [RotateCcw, 'Reinicie quando quiser', 'Um clique e tudo volta ao começo.'],
                  ].map(([Icon, t, d]) => {
                    const I = Icon as typeof MousePointerClick
                    return (
                      <li key={t as string} className="flex gap-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                        <I className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" aria-hidden="true" />
                        <span>
                          <span className="block font-semibold">{t as string}</span>
                          <span className="block text-sm text-white/65">{d as string}</span>
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          </section>

          {/* ---------------- Soluções por tipo de loja ---------------- */}
          <section id="solucoes" aria-labelledby="solucoes-title" className="pb-20 sm:pb-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <SectionHeading id="solucoes-title" eyebrow="Soluções" title="Feito para o seu tipo de loja" />
              <div className="mt-12 grid gap-5 md:grid-cols-2">
                {[
                  ['/mercadinhos/', ShoppingBasket, 'Mercadinhos e mercearias', 'Caixa rápido no balcão, fechamento conferido e estoque sem planilha, para quem toca a loja no dia a dia.'],
                  ['/supermercados/', Warehouse, 'Supermercados de médio porte', 'Vários operadores com caixa próprio, permissões por função e fechamento por caixa e período.'],
                ].map(([href, Icon, t, d]) => {
                  const I = Icon as typeof Warehouse
                  return (
                    <a key={href as string} href={href as string} data-reveal className="lift group flex flex-col rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 ring-1 ring-brand-200">
                        <I className="h-5 w-5 text-brand-700" aria-hidden="true" />
                      </span>
                      <span className="mt-5 text-xl font-bold tracking-tight text-gray-900">{t as string}</span>
                      <span className="mt-2 flex-1 text-[15px] leading-relaxed text-gray-600">{d as string}</span>
                      <span className="mt-5 inline-flex items-center gap-1.5 font-semibold text-brand-700">
                        Ver solução <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </a>
                  )
                })}
              </div>
            </div>
          </section>

          {/* ---------------- Como funciona: um dia de loja ---------------- */}
          <section id="como-funciona" aria-labelledby="fluxo-title" className="py-20 sm:py-24">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20 lg:px-8">
              <div data-reveal className="lg:sticky lg:top-28 lg:self-start">
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-700">Como funciona</p>
                <h2 id="fluxo-title" className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Um dia de loja no Venddi</h2>
                <p className="mt-4 text-lg leading-relaxed text-gray-600">
                  Do fundo de troco da manhã à conferência da noite, cada etapa fica registrada — com operador, valor e motivo.
                </p>
                <a href="#teste" className={btn({ className: 'mt-8' })}>
                  Quero testar na minha loja
                  <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <ol data-flow className="relative space-y-3">
                <span aria-hidden="true" className="absolute bottom-8 left-[27px] top-8 w-px bg-gray-200" />
                <span aria-hidden="true" data-flow-line className="absolute bottom-8 left-[27px] top-8 w-px origin-top bg-brand-500" />
                {passos.map((p, i) => (
                  <li key={p.titulo} data-flow-step className="relative flex gap-4 rounded-2xl p-3">
                    <span className="flow-dot relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white ring-4 ring-white transition-colors duration-300">
                      {i + 1}
                    </span>
                    <div className="pb-2 pt-0.5">
                      <h3 className="text-lg font-semibold text-gray-900">{p.titulo}</h3>
                      <p className="mt-1 text-[15px] leading-relaxed text-gray-600">{p.texto}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* ---------------- Confiança ---------------- */}
          <section aria-labelledby="confianca-title" className="bg-brand-950 py-20 text-white sm:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div data-reveal className="max-w-2xl">
                <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-brand-300">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Segurança e organização
                </p>
                <h2 id="confianca-title" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Feito para quem precisa confiar no caixa</h2>
              </div>
              <ul className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10 sm:grid-cols-2 lg:grid-cols-4">
                {confianca.map((c, i) => {
                  const Icon = confiancaIcons[i]
                  return (
                    <li key={c.titulo} data-reveal className="bg-brand-950 p-6">
                      <Icon className="h-5 w-5 text-brand-400" aria-hidden="true" />
                      <h3 className="mt-4 font-semibold">{c.titulo}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-white/70">{c.texto}</p>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>

          {/* ---------------- Planos ---------------- */}
          <section id="planos" aria-labelledby="planos-title" className="py-20 sm:py-24">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <SectionHeading id="planos-title" eyebrow="Planos" title="Escolha depois de testar" text="Comece pelo teste grátis de 15 dias. Sem cartão de crédito." />
              <div className="mt-14 grid gap-5 md:grid-cols-3">
                {planos.map(([n, p], i) => {
                  const featured = i === 1
                  return (
                    <article
                      key={n}
                      data-reveal
                      className={`lift flex flex-col rounded-2xl p-8 ${featured ? 'bg-gray-950 text-white shadow-xl ring-1 ring-gray-950' : 'bg-white shadow-sm ring-1 ring-gray-200'}`}
                    >
                      <h3 className={`text-lg font-semibold ${featured ? 'text-white' : 'text-gray-900'}`}>{n}</h3>
                      <p className={`mt-4 text-5xl font-bold tracking-tight tabular-nums ${featured ? 'text-white' : 'text-gray-900'}`}>
                        <span className="align-top text-xl font-semibold">R$ </span>{p}
                        <small className={`text-base font-medium ${featured ? 'text-white/60' : 'text-gray-500'}`}>/mês</small>
                      </p>
                      <a href="#teste" className={btn({ variant: featured ? 'primary' : 'outline', size: 'lg', className: 'mt-8 w-full' })}>
                        Teste grátis por 15 dias
                      </a>
                    </article>
                  )
                })}
              </div>
              <p className="mt-8 text-center">
                <a href="/precos" className="inline-flex items-center gap-1.5 rounded font-semibold text-brand-700 underline-offset-4 hover:underline">
                  Ver detalhes dos planos <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </p>
            </div>
          </section>

          {/* PROVA SOCIAL: não publicar depoimentos ou números sem autorização real do cliente. */}

          {/* ---------------- FAQ ---------------- */}
          <section id="perguntas" aria-labelledby="faq-title" className="border-y border-gray-200/70 bg-gray-50 py-20 sm:py-24">
            <div className="mx-auto max-w-3xl px-4 sm:px-6">
              <SectionHeading id="faq-title" eyebrow="Dúvidas" title="Perguntas frequentes" />
              <div className="mt-12 space-y-3">
                {faq.map(([q, a]) => (
                  <details key={q} data-reveal className="group rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 open:ring-gray-300">
                    <summary className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl px-6 py-5 text-[15px] font-semibold text-gray-900">
                      {q}
                      <Plus className="faq-icon h-5 w-5 shrink-0 text-gray-500" aria-hidden="true" />
                    </summary>
                    <p className="px-6 pb-5 leading-relaxed text-gray-600">{a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          {/* ---------------- Teste grátis (formulário de lead) ---------------- */}
          <section aria-labelledby="teste-title" className="py-20 sm:py-24">
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
              <div data-reveal>
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-700">Teste grátis</p>
                <h2 id="teste-title" className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Veja o Venddi funcionando na sua loja</h2>
                <p className="mt-4 text-lg leading-relaxed text-gray-600">Sem cartão de crédito e sem instalação. Você só precisa de um computador com navegador.</p>
                <ol className="mt-10 space-y-6">
                  {[
                    ['Você preenche o formulário', 'Leva menos de um minuto.'],
                    ['Nossa equipe chama no WhatsApp', 'Para entender a sua loja e tirar dúvidas.'],
                    ['Liberamos 15 dias de teste', 'Com acesso ao PDV, estoque, vendas e financeiro.'],
                  ].map(([t, d], i) => (
                    <li key={t} className="flex gap-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-800 ring-1 ring-brand-200">{i + 1}</span>
                      <div>
                        <p className="font-semibold text-gray-900">{t}</p>
                        <p className="text-[15px] text-gray-600">{d}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div data-reveal>
                <LeadForm />
              </div>
            </div>
          </section>

          {/* ---------------- CTA final ---------------- */}
          <section aria-labelledby="cta-title" className="px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
            <div data-reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-brand-700 px-6 py-14 text-center sm:px-12 sm:py-16">
              <ScanBarcode aria-hidden="true" className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 text-white/[0.06]" />
              <h2 id="cta-title" className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Pronto para organizar o caixa?</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">Teste grátis por 15 dias. Sem cartão. Cancele quando quiser.</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <a href="#teste" className={btn({ variant: 'secondary', size: 'lg' })}>
                  Pedir meu teste grátis
                  <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
                </a>
                <a href="/demonstracao" className={btn({ size: 'lg', className: 'bg-white/10 text-white shadow-none ring-1 ring-inset ring-white/25 hover:bg-white/15' })}>
                  Experimentar a demonstração
                </a>
              </div>
            </div>
          </section>
        </main>

        <SiteFooter />
        <WhatsAppButton />
      </LandingMotion>
    </>
  )
}

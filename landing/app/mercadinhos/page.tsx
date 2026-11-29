import type { Metadata } from 'next'
import { ArrowRight, Check, ScanBarcode, ClipboardCheck, PackageSearch, Users, Globe, Receipt } from 'lucide-react'
import PageShell, { PageHero } from '@/components/PageShell'
import LeadForm from '../LeadForm'
import { btn } from '@/components/Button'

export const metadata: Metadata = {
  title: 'Venddi para mercadinhos e mercearias · PDV e controle de caixa',
  description: 'Caixa rápido com leitor de código de barras, fechamento conferido, estoque com alerta e contas da loja. Experimente a demonstração sem cadastro.',
  alternates: { canonical: '/mercadinhos/' },
}

// Somente funcionalidades existentes no app (src/pages).
const beneficios = [
  [ScanBarcode, 'Fila andando no caixa', 'Leitor de código de barras, busca por nome ou SKU e atalhos de teclado. Dinheiro, cartão ou PIX, inclusive combinados.'],
  [ClipboardCheck, 'Caixa que fecha certo', 'Fundo de troco, sangria e suprimento com motivo. No fechamento, o valor contado é comparado com o esperado.'],
  [PackageSearch, 'Estoque sem surpresa', 'Entrada de mercadoria com nota, baixa a cada venda e aviso de estoque baixo antes de faltar na prateleira.'],
  [Receipt, 'Vendas e contas no mesmo lugar', 'Histórico de vendas, cancelamento com motivo e contas a pagar e a receber.'],
  [Users, 'Cada um vê o que precisa', 'Operador de caixa não acessa o financeiro. Funcionários entram por convite, com senha própria.'],
  [Globe, 'Sem instalação', 'Roda no navegador, no computador que a loja já tem.'],
] as const

export default function Page() {
  return (
    <PageShell whatsapp="mercadinho">
      <PageHero
        eyebrow="Para mercadinhos e mercearias"
        title="O balcão organizado, do primeiro cliente ao fechamento"
        text="O Venddi foi pensado para a loja de bairro: quem está no caixa vende rápido, e quem é dono sabe quanto vendeu e quanto sobrou no fim do dia."
      >
        <a href="/demonstracao" className={btn({ size: 'lg' })}>
          Experimentar sem cadastro
          <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
        </a>
        <a href="#demonstracao-guiada" className={btn({ variant: 'outline', size: 'lg' })}>Agendar demonstração</a>
      </PageHero>

      <section aria-labelledby="beneficios-title" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="beneficios-title" data-reveal className="text-center text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">O que muda na rotina</h2>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {beneficios.map(([Icon, t, d]) => (
              <li key={t} data-reveal className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <Icon className="h-6 w-6 text-brand-600" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-gray-600">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="planos-merc-title" className="border-y border-gray-200/70 bg-gray-50 py-16">
        <div data-reveal className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <h2 id="planos-merc-title" className="text-2xl font-bold tracking-tight text-gray-900">Planos a partir de R$ 79/mês</h2>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
              {['Teste grátis por 15 dias', 'Sem cartão de crédito', 'Cancele quando quiser'].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-brand-600" aria-hidden="true" />{t}</li>
              ))}
            </ul>
          </div>
          <a href="/#planos" className={btn({ variant: 'outline' })}>Ver planos</a>
        </div>
      </section>

      <section id="demonstracao-guiada" aria-label="Agendar demonstração" className="scroll-mt-20 py-20 sm:py-24">
        <div className="mx-auto max-w-xl px-4" data-reveal>
          <LeadForm intent="demonstracao" defaultSegment="Mercadinho / mercearia" id="form-mercadinho" />
        </div>
      </section>
    </PageShell>
  )
}

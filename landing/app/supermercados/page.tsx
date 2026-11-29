import type { Metadata } from 'next'
import { ArrowRight, Check, Minus, UsersRound, ClipboardList, ShieldCheck, Ban, ScanBarcode, LayoutDashboard } from 'lucide-react'
import PageShell, { PageHero } from '@/components/PageShell'
import LeadForm from '../LeadForm'
import { btn } from '@/components/Button'

export const metadata: Metadata = {
  title: 'Venddi para supermercados · vários caixas, permissões e fechamento por operador',
  description: 'Vários operadores com caixa próprio, fechamento por caixa e período, permissões por função e cancelamento com motivo. Veja o que já atende e o que ainda não.',
  alternates: { canonical: '/supermercados/' },
}

// O que o app faz hoje (conferido no código).
const atende = [
  [UsersRound, 'Vários operadores ao mesmo tempo', 'Cada operador abre o próprio caixa, com fundo de troco, sangrias e suprimentos.'],
  [ClipboardList, 'Fechamento por caixa e período', 'Vendas por forma de pagamento, estornos, cancelamentos e diferença entre contado e esperado.'],
  [ShieldCheck, 'Permissões por função', 'Dono, administrador, gerente, operador de caixa e vendedor, cada um com o seu acesso.'],
  [Ban, 'Cancelamento com motivo', 'Só quem tem permissão cancela; o motivo fica no histórico, o estoque volta e o dinheiro é estornado no caixa.'],
  [ScanBarcode, 'Estoque que não fica negativo', 'Baixa a cada venda, com bloqueio quando não há saldo, inclusive com vendas simultâneas.'],
  [LayoutDashboard, 'Painel de gestão', 'Faturamento, ticket médio, cancelamentos e pendências do financeiro.'],
] as const

// O que ainda NÃO existe no produto (honestidade comercial).
const naoAtende = [
  'Balança integrada ao PDV',
  'Emissão de NFC-e (módulo fiscal ainda desligado)',
  'Integração com maquininha (TEF)',
  'Várias lojas na mesma conta',
]

export default function Page() {
  return (
    <PageShell whatsapp="supermercado">
      <PageHero
        eyebrow="Para supermercados de médio porte"
        title="Vários caixas, um fechamento que bate"
        text="Controle por operador, permissões por função e cancelamentos com motivo, para operações com mais de um caixa e equipe maior."
      >
        <a href="/demonstracao" className={btn({ size: 'lg' })}>
          Experimentar sem cadastro
          <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
        </a>
        <a href="#demonstracao-guiada" className={btn({ variant: 'outline', size: 'lg' })}>Conversar com a equipe</a>
      </PageHero>

      <section aria-labelledby="atende-title" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="atende-title" data-reveal className="text-center text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">O que o Venddi já faz</h2>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {atende.map(([Icon, t, d]) => (
              <li key={t} data-reveal className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <Icon className="h-6 w-6 text-brand-600" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-gray-600">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="ainda-title" className="border-y border-gray-200/70 bg-gray-50 py-16 sm:py-20">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 md:grid-cols-2 md:items-center lg:px-8">
          <div data-reveal>
            <h2 id="ainda-title" className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">O que ainda não tem</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-gray-600">
              Preferimos dizer antes: se a sua operação depende de algum destes itens hoje, fale com a gente para avaliarmos juntos.
            </p>
          </div>
          <ul data-reveal className="space-y-3 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
            {naoAtende.map((t) => (
              <li key={t} className="flex items-center gap-3 text-[15px] text-gray-800">
                <Minus className="h-4 w-4 shrink-0 text-gray-500" aria-hidden="true" />
                <span><span className="sr-only">Ainda não disponível: </span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="planos-super-title" className="py-16">
        <div data-reveal className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <h2 id="planos-super-title" className="text-2xl font-bold tracking-tight text-gray-900">Planos de R$ 79 a R$ 249/mês</h2>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
              {['Teste grátis por 15 dias', 'Sem cartão de crédito'].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-brand-600" aria-hidden="true" />{t}</li>
              ))}
            </ul>
          </div>
          <a href="/#planos" className={btn({ variant: 'outline' })}>Ver planos</a>
        </div>
      </section>

      <section id="demonstracao-guiada" aria-label="Agendar demonstração" className="scroll-mt-20 pb-20 sm:pb-24">
        <div className="mx-auto max-w-xl px-4" data-reveal>
          <LeadForm intent="demonstracao" defaultSegment="Supermercado" id="form-supermercado" />
        </div>
      </section>
    </PageShell>
  )
}

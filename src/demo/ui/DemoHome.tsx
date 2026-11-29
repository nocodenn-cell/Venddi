import { Link } from 'react-router-dom'
import { ArrowRight, ShoppingCart, DollarSign, Package, Receipt, ClipboardList, Wallet, LayoutDashboard, MessageCircle } from 'lucide-react'
import { DEMO_WHATSAPP_MESSAGE, whatsappLink } from './demoActions'

// Roteiros curtos, só com ações que as telas reais permitem.
const paths = [
  {
    to: '/app/pdv',
    icon: ShoppingCart,
    title: 'Frente de Caixa (PDV)',
    steps: ['Busque "arroz" ou um código de barras', 'Ajuste as quantidades no carrinho', 'Finalize em dinheiro, cartão ou PIX'],
  },
  {
    to: '/app/caixas',
    icon: DollarSign,
    title: 'Caixa',
    steps: ['Veja o fundo de troco e o saldo esperado', 'Registre uma sangria ou um suprimento', 'Feche o caixa informando o valor contado'],
  },
  {
    to: '/app/produtos',
    icon: Package,
    title: 'Produtos e estoque',
    steps: ['Encontre os itens com estoque baixo', 'Registre uma entrada de mercadoria', 'Cadastre ou edite um produto'],
  },
  {
    to: '/app/vendas',
    icon: Receipt,
    title: 'Vendas',
    steps: ['Consulte as vendas do período', 'Cancele uma venda informando o motivo', 'Veja o estoque e o caixa se ajustarem'],
  },
  {
    to: '/app/fechamentos',
    icon: ClipboardList,
    title: 'Fechamento de caixa',
    steps: ['Compare os caixas dos últimos dias', 'Vendas por forma de pagamento', 'Diferença entre contado e esperado'],
  },
  {
    to: '/app/financeiro',
    icon: Wallet,
    title: 'Financeiro',
    steps: ['Contas a pagar e a receber', 'Crie uma conta nova', 'Registre um pagamento'],
  },
  {
    to: '/app/gestao',
    icon: LayoutDashboard,
    title: 'Painel de gestão',
    steps: ['Faturamento e ticket médio', 'Cancelamentos do período', 'Pendências do financeiro'],
  },
]

export function DemoHome() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="enter-stagger">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-700">Demonstração do Venddi</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl" style={{ '--delay': '40ms' } as React.CSSProperties}>
          Experimente o sistema como se fosse a sua loja
        </h1>
        <p className="mt-3 max-w-2xl text-base text-gray-600 sm:text-lg" style={{ '--delay': '100ms' } as React.CSSProperties}>
          Estas são as telas reais do Venddi, abertas com um mercadinho fictício. O caixa de hoje já está aberto:
          venda, cancele, registre sangria, feche o caixa. Use "Reiniciar" na faixa amarela para começar de novo.
        </p>
      </section>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {paths.map(({ to, icon: Icon, title, steps }) => (
          <li key={to}>
            <Link
              to={to}
              className="group flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-brand-300 hover:shadow-md"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 ring-1 ring-brand-200">
                  <Icon className="h-5 w-5 text-brand-700" aria-hidden="true" />
                </span>
                <span className="text-base font-semibold text-gray-900">{title}</span>
              </span>
              <ol className="mt-4 flex-1 space-y-1.5 text-sm text-gray-600">
                {steps.map((s, i) => (
                  <li key={s} className="flex gap-2">
                    <span className="tabular w-4 shrink-0 font-semibold text-gray-400">{i + 1}.</span>
                    {s}
                  </li>
                ))}
              </ol>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                Abrir <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-brand-950 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="text-xl font-bold">Quer ver com os produtos da sua loja?</h2>
          <p className="mt-1 text-white/75">Agende uma demonstração personalizada com a nossa equipe.</p>
        </div>
        <a
          href={whatsappLink(DEMO_WHATSAPP_MESSAGE)}
          target="_blank"
          rel="noopener noreferrer"
          className="pressable inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-brand-800 hover:bg-brand-50"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Falar no WhatsApp
        </a>
      </section>
    </div>
  )
}

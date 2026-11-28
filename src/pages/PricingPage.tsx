import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui'
import { CheckCircle2, ArrowRight } from 'lucide-react'
import { BrandMark } from '@/components/brand/BrandMark'

export function PricingPage() {
  const plans = [
    {
      name: 'Básico',
      price: 'R$ 79',
      period: '/mês',
      description: 'Para lojas que estão começando',
      features: [
        '1 ponto de venda (PDV)',
        'Até 300 produtos',
        'Controle de estoque básico',
        'Relatórios de vendas',
        'Fechamento de caixa',
        'Suporte por e-mail',
      ],
      cta: 'Começar agora',
      highlighted: false,
    },
    {
      name: 'Profissional',
      price: 'R$ 149',
      period: '/mês',
      description: 'Para lojas em crescimento',
      features: [
        'Até 3 pontos de venda',
        'Produtos ilimitados',
        'Controle de estoque avançado',
        'Relatórios completos',
        'Múltiplos operadores',
        'Suporte prioritário',
      ],
      cta: 'Começar agora',
      highlighted: true,
    },
    {
      name: 'Premium',
      price: 'R$ 249',
      period: '/mês',
      description: 'Para operações com mais caixas e equipe maior',
      features: [
        'PDVs ilimitados',
        'Produtos ilimitados',
        'Relatórios avançados',
        'Suporte dedicado',
        'Gerente de conta',
        'Treinamento personalizado',
      ],
      cta: 'Falar com vendas',
      highlighted: false,
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      <a href="#planos" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-gray-900 focus:px-4 focus:py-2 focus:text-sm focus:text-white">Pular para os planos</a>
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-gray-200/80 bg-white/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="rounded-lg" aria-label="Venddi — Início">
              <BrandMark withName />
            </Link>
            <div className="flex items-center gap-3">
              <Link to="/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>Entrar</Link>
              <Link to="/cadastro" className={buttonVariants({ size: 'sm' })}>15 dias grátis</Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-gray-200/70 bg-gray-50 py-16 sm:py-20">
        <div className="enter-stagger max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.14em] text-brand-700">Planos</p>
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 mb-6" style={{ '--delay': '60ms' } as React.CSSProperties}>
            Planos simples para<br />
            <span className="text-brand-700">vendas sem complicação</span>
          </h1>
          <p className="text-lg text-gray-600" style={{ '--delay': '140ms' } as React.CSSProperties}>
            Comece com 15 dias grátis. Sem cartão de crédito. Cancele quando quiser.
          </p>
        </div>
      </section>

      {/* Pricing Cards */}
      <section id="planos" className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 items-start">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex h-full flex-col rounded-2xl p-8 ${
                  plan.highlighted
                    ? 'bg-gray-950 text-white shadow-xl ring-1 ring-gray-950'
                    : 'bg-white ring-1 ring-gray-200 shadow-sm'
                }`}
              >
                {plan.highlighted && (
                  <div className="mb-4 inline-flex w-fit rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-300 ring-1 ring-inset ring-brand-400/30">
                    Mais popular
                  </div>
                )}
                <h3 className={`text-2xl font-bold mb-2 ${plan.highlighted ? 'text-white' : 'text-gray-900'}`}>
                  {plan.name}
                </h3>
                <p className={`text-sm mb-6 ${plan.highlighted ? 'text-white/80' : 'text-gray-600'}`}>
                  {plan.description}
                </p>
                <div className="mb-6">
                  <span className={`tabular text-4xl font-bold tracking-tight ${plan.highlighted ? 'text-white' : 'text-gray-900'}`}>
                    {plan.price}
                  </span>
                  <span className={`text-sm ${plan.highlighted ? 'text-white/80' : 'text-gray-600'}`}>
                    {plan.period}
                  </span>
                </div>
                <ul className="mb-8 flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <CheckCircle2 className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                        plan.highlighted ? 'text-brand-400' : 'text-brand-600'
                      }`} />
                      <span className={`text-sm ${plan.highlighted ? 'text-white/85' : 'text-gray-700'}`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/cadastro"
                  className={buttonVariants({ size: 'lg', variant: plan.highlighted ? 'primary' : 'outline', className: 'w-full' })}
                >
                  {plan.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 sm:py-20 bg-gray-50 border-y border-gray-200/70">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Perguntas frequentes
          </h2>
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-6 ring-1 ring-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Como funciona o teste grátis de 15 dias?
              </h3>
              <p className="text-gray-600">
                Você cria sua conta e tem acesso completo ao Venddi por 15 dias, sem precisar 
                cadastrar cartão de crédito. Ao final do período, você pode escolher um plano 
                pago ou simplesmente não continuar, sem nenhum custo.
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 ring-1 ring-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Preciso de conhecimento técnico para usar?
              </h3>
              <p className="text-gray-600">
                Não! O Venddi foi feito para ser extremamente simples. Se você sabe usar um 
                computador básico, consegue usar o Venddi. A interface é intuitiva e focada 
                em vendas rápidas.
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 ring-1 ring-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Posso cancelar a qualquer momento?
              </h3>
              <p className="text-gray-600">
                Sim! Não há fidelidade. Você pode cancelar sua assinatura quando quiser, 
                sem multas ou taxas. 
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 ring-1 ring-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Meus dados estão seguros?
              </h3>
              <p className="text-gray-600">
                Cada loja só acessa os próprios dados, o acesso dentro da loja é definido por função (dono, gerente, operador de caixa…) e a conexão com o sistema é criptografada (HTTPS).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-16 sm:py-20 bg-brand-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Pronto para começar?
          </h2>
          <p className="text-lg text-white/75 mb-8">
            Crie sua conta agora e teste grátis por 15 dias.
          </p>
          <Link
            to="/cadastro"
            className={buttonVariants({ size: 'lg', variant: 'secondary', className: 'bg-white text-brand-800 hover:bg-brand-50' })}
          >
            Criar minha conta grátis
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="mb-4 flex justify-center">
              <BrandMark withName inverted />
            </div>
            <p className="text-sm text-gray-400 mb-4">
              © 2026 Venddi. Um produto Nature Code. Todos os direitos reservados.
            </p>
            <div className="flex items-center justify-center gap-6 text-sm text-gray-400">
              <Link to="/" className="hover:text-white">Início</Link>
              <a href="/termos/" className="hover:text-white">Termos</a>
              <a href="/privacidade/" className="hover:text-white">Privacidade</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

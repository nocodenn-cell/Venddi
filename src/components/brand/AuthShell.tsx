import { CheckCircle2 } from 'lucide-react'
import { BrandMark } from './BrandMark'

interface AuthShellProps {
  title: string
  description?: string
  children: React.ReactNode
  /** Largura do formulário. "wide" para o cadastro, que tem campos em duas colunas. */
  width?: 'default' | 'wide'
}

// Somente recursos existentes no app (src/pages): PDV, caixa, estoque, vendas e financeiro.
const highlights = [
  'Frente de caixa com leitor de código de barras e PIX, dinheiro ou cartão',
  'Abertura, sangria, suprimento e fechamento de caixa conferidos',
  'Entrada de estoque e alerta de produto acabando',
  'Vendas, contas a pagar e a receber no mesmo lugar',
]

/**
 * Moldura das telas de autenticação (login, cadastro, convite).
 * Painel institucional à esquerda só a partir de lg; no celular, o formulário ocupa a tela.
 * Entrada única com stagger curto (.enter-stagger) — reduced-motion vira só opacidade.
 */
export function AuthShell({ title, description, children, width = 'default' }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="relative hidden overflow-hidden bg-brand-950 text-white lg:flex lg:flex-col lg:justify-between p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
        <a href="/" className="relative w-fit rounded-lg">
          <BrandMark size="md" withName inverted />
        </a>

        <div className="relative max-w-md">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-300">PDV e gestão para o varejo</p>
          <p className="mt-4 text-3xl font-semibold leading-tight tracking-tight">
            O caixa da sua loja rápido, conferido e sob controle.
          </p>
          <ul className="mt-8 space-y-3.5">
            {highlights.map((item) => (
              <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-white/80">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/50">Roda no navegador. Sem instalação.</p>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-8 sm:px-10 lg:min-h-0 lg:justify-center lg:py-12">
        <a href="/" className="mb-10 w-fit rounded-lg lg:hidden">
          <BrandMark withName />
        </a>
        <div className={`enter-stagger mx-auto w-full ${width === 'wide' ? 'max-w-xl' : 'max-w-sm'}`}>
          <header style={{ '--delay': '0ms' } as React.CSSProperties}>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-[28px]">{title}</h1>
            {description && <p className="mt-2 text-[15px] text-gray-600">{description}</p>}
          </header>
          <div className="mt-8" style={{ '--delay': '90ms' } as React.CSSProperties}>
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}

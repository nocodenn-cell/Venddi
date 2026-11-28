import type { Metadata } from 'next'
import { MessageCircle, MonitorPlay } from 'lucide-react'
import PageShell, { PageHero } from '@/components/PageShell'
import LeadForm from '../LeadForm'
import { btn } from '@/components/Button'
import { WA_MESSAGES, waLink } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contato · Venddi',
  description: 'Agende uma demonstração personalizada do Venddi ou fale com a equipe pelo WhatsApp.',
  alternates: { canonical: '/contato/' },
}

export default function Page() {
  const wa = waLink(WA_MESSAGES.contato)
  return (
    <PageShell whatsapp="contato">
      <PageHero
        eyebrow="Contato"
        title="Vamos mostrar o Venddi na rotina da sua loja"
        text="Preencha o formulário e chamamos você no WhatsApp, ou fale direto com a gente agora."
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-8">
          <div data-reveal className="space-y-5">
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="lift flex gap-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <MessageCircle className="mt-0.5 h-6 w-6 shrink-0 text-brand-600" aria-hidden="true" />
                <span>
                  <span className="block text-lg font-semibold text-gray-900">WhatsApp</span>
                  <span className="mt-1 block text-[15px] text-gray-600">Fale com a equipe agora. A mensagem já vai preenchida.</span>
                  <span className="mt-3 inline-flex font-semibold text-brand-700">Abrir conversa</span>
                </span>
              </a>
            )}
            <a href="/demonstracao" className="lift flex gap-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <MonitorPlay className="mt-0.5 h-6 w-6 shrink-0 text-brand-600" aria-hidden="true" />
              <span>
                <span className="block text-lg font-semibold text-gray-900">Demonstração sem cadastro</span>
                <span className="mt-1 block text-[15px] text-gray-600">Use as telas reais com dados fictícios de um mercadinho.</span>
                <span className="mt-3 inline-flex font-semibold text-brand-700">Abrir demonstração</span>
              </span>
            </a>
            <p className="text-sm text-gray-500">Atendemos lojas de todo o Brasil, começando por Pernambuco.</p>
          </div>
          <div data-reveal>
            <LeadForm intent="demonstracao" id="form-contato" />
            <p className="mt-4 text-center text-sm text-gray-500">
              Prefere testar sozinho? <a href="/#teste" className={btn({ variant: 'ghost', size: 'sm', className: 'text-brand-700' })}>Pedir teste grátis de 15 dias</a>
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  )
}

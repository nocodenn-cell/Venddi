import { Info } from 'lucide-react'
import PageShell from './PageShell'

export const LEGAL_UPDATED = '28 de novembro de 2026'

/** Moldura dos textos legais: leitura confortável, aviso de versão preliminar e data. */
export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <h1 data-hero="0" className="text-4xl font-bold tracking-tight text-gray-950">{title}</h1>
        <p data-hero="0" className="mt-3 text-sm text-gray-500">Última atualização: {LEGAL_UPDATED}</p>
        <p data-hero="1" className="mt-6 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Versão preliminar, em revisão jurídica. Pode ser atualizada; a data acima indica a versão em vigor.
        </p>
        <div
          data-hero="2"
          className="mt-10 space-y-8 text-[15px] leading-relaxed text-gray-700 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-gray-900 [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:font-semibold [&_a]:text-brand-700 [&_a]:underline [&_a]:underline-offset-2"
        >
          {children}
        </div>
      </article>
    </PageShell>
  )
}

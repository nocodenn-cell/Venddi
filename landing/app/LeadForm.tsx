'use client'
import { useState } from 'react'
import { trackLead } from '@/lib/track'
import { insertLead, leadSchema, readUtm, SEGMENTOS, THANKS_KEY, type Segmento } from '@/lib/lead'

type Errors = Partial<Record<'nome' | 'whatsapp' | 'loja' | 'cidade' | 'segmento', string>>

export type LeadIntent = 'teste' | 'demonstracao'

const COPY: Record<LeadIntent, { title: string; button: string; sub: string }> = {
  teste: { title: 'Teste grátis por 15 dias', button: 'Quero testar grátis', sub: 'Nossa equipe chama você no WhatsApp para liberar o teste.' },
  demonstracao: {
    title: 'Agende uma demonstração',
    button: 'Quero uma demonstração',
    sub: 'Mostramos o Venddi com a rotina da sua loja, pelo WhatsApp ou chamada de vídeo.',
  },
}

export default function LeadForm({ intent = 'teste', defaultSegment, id = 'teste' }: { intent?: LeadIntent; defaultSegment?: Segmento; id?: string }) {
  const [errors, setErrors] = useState<Errors>({})
  const [msg, setMsg] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const copy = COPY[intent]

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (sending) return
    setMsg(null)
    const form = new FormData(e.currentTarget)

    // Anti-spam sem custo: só o campo-armadilha (invisível e fora do teclado). Sem filtro por tempo,
    // para não descartar pessoas reais que usam o preenchimento automático do navegador.
    if (String(form.get('ref_extra') ?? '') !== '') {
      window.location.assign('/obrigado/')
      return
    }
    form.delete('ref_extra')

    const parsed = leadSchema.safeParse(Object.fromEntries(form))
    if (!parsed.success) {
      const f = parsed.error.flatten().fieldErrors
      setErrors(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v?.[0]])) as Errors)
      return
    }
    setErrors({})
    setSending(true)
    try {
      const protocol = await insertLead(parsed.data, readUtm(window.location.search))
      trackLead()
      try {
        sessionStorage.setItem(THANKS_KEY, JSON.stringify({ p: protocol, n: parsed.data.nome, l: parsed.data.loja, i: intent, s: parsed.data.segmento }))
      } catch {
        /* navegação privada sem storage: a página de obrigado mostra a versão genérica */
      }
      window.location.assign('/obrigado/')
    } catch (err) {
      console.error('[venddi-lead] erro no envio:', err instanceof Error ? err.message : err)
      setMsg(err instanceof Error ? err.message : 'Erro inesperado. Tente novamente.')
    } finally {
      setSending(false) // o formulário nunca fica travado
    }
  }

  const field = (name: keyof Errors, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label>
      {label}
      <input name={name} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${id}-${name}-erro` : undefined} {...props} />
      {errors[name] && <small id={`${id}-${name}-erro`} role="alert">{errors[name]}</small>}
    </label>
  )

  return (
    <form id={id} onSubmit={onSubmit} noValidate className="card">
      <h2>{copy.title}</h2>
      <p className="muted" style={{ marginTop: 0 }}>{copy.sub}</p>
      {field('nome', 'Seu nome', { autoComplete: 'name' })}
      {field('whatsapp', 'WhatsApp (com DDD)', { inputMode: 'tel', autoComplete: 'tel', placeholder: '81 99999-9999' })}
      {field('loja', 'Nome da loja', { autoComplete: 'organization' })}
      {field('cidade', 'Cidade', { autoComplete: 'address-level2', placeholder: 'Camaragibe' })}
      <label>Tipo de loja
        <select name="segmento" defaultValue={defaultSegment ?? ''} aria-invalid={!!errors.segmento} aria-describedby={errors.segmento ? `${id}-segmento-erro` : undefined}>
          <option value="" disabled>Escolha…</option>
          {SEGMENTOS.map((s) => <option key={s}>{s}</option>)}
        </select>
        {errors.segmento && <small id={`${id}-segmento-erro`} role="alert">{errors.segmento}</small>}
      </label>
      {/* Campo-armadilha para robôs: invisível e fora da navegação por teclado. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label>Não preencha<input name="ref_extra" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
      </div>
      <button type="submit" disabled={sending}>{sending ? 'Enviando…' : copy.button}</button>
      {msg && <p role="alert" className="err">{msg}</p>}
      <p className="muted"><small>Usamos seus dados só para falar com você sobre o Venddi. Podemos usar cookies de medição (Google/Meta) para melhorar nossos anúncios. Veja a <a href="/privacidade/" style={{ textDecoration: 'underline' }}>Política de Privacidade</a>.</small></p>
    </form>
  )
}

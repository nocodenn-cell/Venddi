'use client'
import { useEffect, useState } from 'react'
import { WA_MESSAGES, waLink } from '@/lib/site'
import { THANKS_KEY } from '@/lib/lead'

type Data = { p?: string; n?: string; l?: string; i?: 'teste' | 'demonstracao'; s?: string }

export default function Thanks() {
  const [d, setD] = useState<Data>({})
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(THANKS_KEY)
      if (raw) setD(JSON.parse(raw) as Data)
    } catch {
      /* sem storage: versão genérica */
    }
  }, [])

  const demo = d.i === 'demonstracao'
  const pedido = demo ? 'uma demonstração do Venddi' : 'o teste grátis de 15 dias do Venddi'
  const msg = d.n
    ? `Olá! Sou ${d.n}${d.l ? `, da loja ${d.l}` : ''}. Acabei de pedir ${pedido}${d.p ? ` (protocolo ${d.p})` : ''}.`
    : WA_MESSAGES.contato
  const href = waLink(msg)

  return (
    <section className="card">
      <h1>Recebemos seu pedido!</h1>
      {d.p && <p>Protocolo: <strong>{d.p}</strong></p>}
      <p>{demo ? 'Vamos chamar você no WhatsApp para combinar a demonstração.' : 'Vamos chamar você no WhatsApp para liberar o teste grátis por 15 dias.'}</p>
      {href ? <a className="btn" href={href} target="_blank" rel="noopener noreferrer">Falar agora no WhatsApp</a> : null}
      <p>Enquanto isso, <a href="/demonstracao">experimente a demonstração</a> ou <a href="/">volte ao site</a>.</p>
    </section>
  )
}

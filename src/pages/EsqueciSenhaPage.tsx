import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Input } from '@/components/ui'
import { AuthShell } from '@/components/brand/AuthShell'
import { resetPassword } from '@/lib/services/auth'

// Pede o link de redefinição de senha. A resposta é sempre a mesma, exista ou não a conta,
// para não revelar quais e-mails estão cadastrados.
export function EsqueciSenhaPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Informe um e-mail válido')
      return
    }
    setSending(true)
    const result = await resetPassword(email.trim())
    setSending(false)
    // Limite de envios do Supabase ou falha de rede: avisa para tentar depois, sem detalhar a conta.
    if (result.error && /rate|limit|network|fetch/i.test(result.error)) {
      setError('Não foi possível enviar agora. Aguarde alguns minutos e tente de novo.')
      return
    }
    setSent(true)
  }

  return (
    <AuthShell title="Esqueci a senha" description="Enviamos um link para você criar uma nova senha.">
      {sent ? (
        <div className="space-y-5">
          <p role="status" className="rounded-lg border border-brand-200 bg-brand-50 p-3 text-sm text-brand-800">
            Se existir uma conta com o e-mail <strong>{email.trim()}</strong>, você vai receber o link em alguns minutos.
            Confira também a caixa de spam.
          </p>
          <Link to="/login" className="inline-flex text-sm font-semibold text-brand-700 hover:underline">Voltar para o login</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5" noValidate>
          <Input
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error ?? undefined}
          />
          <Button type="submit" size="lg" className="w-full" isLoading={sending}>
            Enviar link
          </Button>
          <p className="text-center text-sm text-gray-600">
            Lembrou a senha?{' '}
            <Link to="/login" className="font-semibold text-brand-700 hover:underline">Entrar</Link>
          </p>
        </form>
      )}
    </AuthShell>
  )
}

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, Input } from '@/components/ui'
import { AuthShell } from '@/components/brand/AuthShell'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { parseInviteLinkError } from '@/lib/invite'

// Página aberta pelo link de "Esqueci a senha" (Supabase Auth, tipo recovery).
// O link cria uma sessão temporária; a pessoa define a nova senha, a sessão é encerrada
// e ela entra de novo pelo login com a senha nova.
export function RedefinirSenhaPage() {
  const navigate = useNavigate()
  const linkError = parseInviteLinkError(window.location.hash)
  const [hasSession, setHasSession] = useState<boolean | null>(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || linkError) {
      setHasSession(false)
      return
    }
    let active = true
    // A sessão do link pode chegar logo depois do carregamento (evento PASSWORD_RECOVERY).
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (active && (event === 'PASSWORD_RECOVERY' || session)) setHasSession(true)
    })
    supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) setHasSession(true)
    })
    const timer = setTimeout(() => active && setHasSession((v) => v ?? false), 4000)
    return () => {
      active = false
      clearTimeout(timer)
      sub.subscription.unsubscribe()
    }
  }, [linkError])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres')
      return
    }
    if (password !== confirm) {
      setError('As senhas não conferem')
      return
    }
    if (!supabase) return
    try {
      setSaving(true)
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      await supabase.auth.signOut()
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar a nova senha')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AuthShell title="Nova senha" description="Crie uma nova senha para acessar o Venddi.">
      {hasSession === null && <p role="status" className="text-sm text-gray-500">Verificando o link...</p>}

      {hasSession === false && (
        <div className="space-y-4">
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {linkError === 'expired'
              ? 'Este link expirou. Peça um novo link de redefinição.'
              : 'Este link é inválido ou já foi usado. Peça um novo link de redefinição.'}
          </p>
          <Link to="/esqueci-senha" className="inline-flex text-sm font-semibold text-brand-700 hover:underline">Pedir novo link</Link>
        </div>
      )}

      {hasSession && done && (
        <div className="space-y-4">
          <p role="status" className="rounded-lg border border-brand-200 bg-brand-50 p-3 text-sm text-brand-800">
            Senha alterada. Entre com a nova senha.
          </p>
          <Button onClick={() => navigate('/login', { replace: true })}>Ir para o login</Button>
        </div>
      )}

      {hasSession && !done && (
        <form onSubmit={submit} className="space-y-5">
          {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
          <Input label="Nova senha" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          <Input label="Confirmar nova senha" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
          <Button type="submit" size="lg" className="w-full" isLoading={saving}>
            Salvar nova senha
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

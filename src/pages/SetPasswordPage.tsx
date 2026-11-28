import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Input } from '@/components/ui'
import { AuthShell } from '@/components/brand/AuthShell'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { parseInviteLinkError } from '@/lib/invite'

// Página do link de convite: o funcionário define a senha e depois entra pelo login.
export function SetPasswordPage() {
  const navigate = useNavigate()
  const [hasSession, setHasSession] = useState<boolean | null>(null)
  const linkError = parseInviteLinkError(window.location.hash)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setHasSession(false)
      return
    }
    if (linkError) {
      setHasSession(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => setHasSession(!!data.session))
  }, [])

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
      // A marca password_set é o aceite do convite (usada pela Edge Function)
      const { error: updateError } = await supabase.auth.updateUser({
        password,
        data: { password_set: true },
      })
      if (updateError) throw updateError
      // Sai da sessão do convite: o funcionário entra de novo com e-mail e senha
      await supabase.auth.signOut()
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível definir a senha')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AuthShell title="Definir senha" description="Crie a senha para acessar a Venddi.">
      {hasSession === null && (
        <p role="status" className="text-sm text-gray-500">Verificando convite...</p>
      )}

      {hasSession === false && (
        <div className="space-y-4">
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {linkError === 'expired'
              ? 'Este convite expirou. Peça ao administrador da sua loja para reenviar o convite.'
              : 'Este link é inválido ou já foi usado. Peça ao administrador da sua loja um novo convite.'}
          </p>
          <Button variant="outline" onClick={() => navigate('/login')}>Ir para o login</Button>
        </div>
      )}

      {hasSession && (
        <form onSubmit={submit} className="space-y-5">
          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>
          )}
          <Input
            label="Nova senha"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          <Input
            label="Confirmar senha"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
          />
          <Button type="submit" size="lg" className="w-full" disabled={saving}>
            {saving ? 'Salvando...' : 'Definir senha e entrar'}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

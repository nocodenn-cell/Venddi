import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, type LoginInput } from '@/lib/schemas'
import { useAuthStore } from '@/lib/store/auth'
import { Button, Input } from '@/components/ui'
import { AuthShell } from '@/components/brand/AuthShell'

export function LoginPage() {
  const navigate = useNavigate()
  const { login, isLoading } = useAuthStore()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginInput) => {
    try {
      setError(null)
      await login(data.email, data.password)
      navigate('/app/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao fazer login')
    }
  }

  return (
    <AuthShell title="Entrar no Venddi" description="Acesse o caixa e a gestão da sua loja.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="seu@email.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Senha"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" className="h-4 w-4 rounded border-gray-300 accent-brand-600" />
            Lembrar de mim
          </label>
          <Link to="/esqueci-senha" className="text-sm font-medium text-brand-700 hover:underline">
            Esqueci a senha
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
          Entrar
        </Button>

        <p className="text-center text-sm text-gray-600">
          Não tem uma conta?{' '}
          <Link to="/cadastro" className="font-semibold text-brand-700 hover:underline">
            Criar conta grátis
          </Link>
        </p>

        {import.meta.env.DEV && (
          <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs text-sky-800">
            <strong>Demo (somente dev):</strong> admin@venddi.com / admin123
          </div>
        )}
      </form>
    </AuthShell>
  )
}

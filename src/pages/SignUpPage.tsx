import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Input } from '@/components/ui'
import { AuthShell } from '@/components/brand/AuthShell'
import { useAuthStore } from '@/lib/store/auth'

const registerSchema = z.object({
  fullName: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
  confirmPassword: z.string(),
  companyName: z.string().min(2, 'Nome da loja deve ter pelo menos 2 caracteres'),
  cnpj: z.string().regex(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/, 'CNPJ inválido'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'As senhas não conferem',
  path: ['confirmPassword'],
})

type RegisterInput = z.infer<typeof registerSchema>

export function SignUpPage() {
  const navigate = useNavigate()
  const { register: registerUser, isLoading } = useAuthStore()
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterInput) => {
    try {
      setError(null)
      setInfo(null)
      const pending = await registerUser(data)
      if (pending) {
        setInfo('Enviamos um e-mail de confirmação. Confirme sua conta e depois entre na Venddi.')
        return
      }
      navigate('/app/inicio')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar conta')
    }
  }

  return (
    <AuthShell
      width="wide"
      title="Comece seu teste grátis"
      description="15 dias com acesso completo. Sem cartão de crédito."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {info && (
          <div role="status" className="rounded-lg border border-brand-200 bg-brand-50 p-3 text-sm text-brand-800">
            {info}
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <fieldset className="space-y-4">
          <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">Seus dados</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Seu nome"
              autoComplete="name"
              placeholder="João Silva"
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="joao@loja.com"
              error={errors.email?.message}
              {...register('email')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Senha"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />
            <Input
              label="Confirmar senha"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
          </div>
        </fieldset>

        <fieldset className="space-y-4 border-t border-gray-200 pt-5">
          <legend className="sr-only">Dados da loja</legend>
          <p aria-hidden="true" className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">Dados da loja</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nome da loja"
              autoComplete="organization"
              placeholder="Minha Loja"
              error={errors.companyName?.message}
              {...register('companyName')}
            />
            <Input
              label="CNPJ"
              inputMode="numeric"
              placeholder="00.000.000/0001-00"
              error={errors.cnpj?.message}
              {...register('cnpj')}
            />
          </div>
        </fieldset>

        <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
          Criar minha conta grátis
        </Button>

        <p className="text-center text-sm text-gray-600">
          Já tem uma conta?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Fazer login
          </Link>
        </p>

        <p className="text-center text-xs text-gray-500">
          Ao criar sua conta, você concorda com nossos{' '}
          <a href="/termos/" target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-700">Termos de Uso</a> e{' '}
          <a href="/privacidade/" target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-700">Política de Privacidade</a>.
        </p>
      </form>
    </AuthShell>
  )
}

import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TrialStatusBanner } from '../TrialStatusBanner'
import { OnboardingTour } from '../OnboardingTour'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { Bell, Menu, Search } from 'lucide-react'
import { useAuthStore } from '@/lib/store/auth'

export function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { company } = useAuthStore()
  const location = useLocation()

  // Fecha a gaveta ao trocar de rota (celular/tablet).
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  // Esc fecha a gaveta e trava a rolagem do fundo enquanto ela estiver aberta.
  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [mobileMenuOpen])

  return (
    <div className="min-h-screen bg-gray-50">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-gray-900 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Pular para o conteúdo
      </a>

      <Sidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        isMobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      {/* Fundo da gaveta móvel */}
      {mobileMenuOpen && (
        <div
          className="enter-overlay fixed inset-0 z-40 bg-gray-950/40 lg:hidden"
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div
        className={cn(
          'transition-[margin] duration-300 ease-drawer motion-reduce:transition-none',
          sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
        )}
      >
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-gray-200 bg-white/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/80 sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="app-sidebar"
              className="pressable -ml-1 inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="relative hidden w-full max-w-md sm:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
              <input
                type="search"
                placeholder="Pesquisar..."
                aria-label="Pesquisar"
                className="h-9 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-500 transition-[border-color,box-shadow,background-color] duration-150 hover:border-gray-300 focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/15"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {company && (
              <div className="min-w-0 text-right">
                <p className="truncate text-sm font-semibold text-gray-900">{company.name}</p>
                <p className="hidden truncate text-xs text-gray-500 tabular sm:block">{company.cnpj}</p>
              </div>
            )}
            <button
              type="button"
              aria-label="Notificações"
              className="pressable relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Trial Status Banner */}
        <TrialStatusBanner />

        {/* Onboarding Tour */}
        <OnboardingTour />

        {/* Main Content */}
        <main id="conteudo" tabIndex={-1} className="p-4 focus:outline-none sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

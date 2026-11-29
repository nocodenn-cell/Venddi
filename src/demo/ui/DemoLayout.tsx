import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Sidebar } from '@/components/layout/Sidebar'
import { useAuthStore } from '@/lib/store/auth'
import { DemoBanner } from './DemoBanner'
import { DemoGuide } from './DemoGuide'

/**
 * Moldura da demonstração. Reaproveita o menu lateral REAL do app (mesmos itens e permissões);
 * como a demo roda sob /demonstracao, os links "/app/..." do menu ficam dentro da demo.
 * Não usa o AdminLayout para não acionar o tour de boas-vindas nem a barra de assinatura.
 */
export function DemoLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { company } = useAuthStore()
  const location = useLocation()

  useEffect(() => setMobileOpen(false), [location.pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  const extra = 'rounded-md px-2.5 py-1 text-xs font-semibold transition-colors duration-150'

  return (
    <div className="min-h-screen bg-gray-50">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-gray-900 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Pular para o conteúdo
      </a>

      <Sidebar
        isCollapsed={collapsed}
        onToggle={() => setCollapsed((v) => !v)}
        isMobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      {mobileOpen && (
        <div className="enter-overlay fixed inset-0 z-40 bg-gray-950/40 lg:hidden" aria-hidden="true" onClick={() => setMobileOpen(false)} />
      )}

      <div className={cn('transition-[margin] duration-300 ease-drawer motion-reduce:transition-none', collapsed ? 'lg:ml-16' : 'lg:ml-64')}>
        <DemoBanner />
        <header className="flex min-h-14 flex-wrap items-center gap-3 border-b border-gray-200 bg-white px-4 py-2 sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu"
            aria-expanded={mobileOpen}
            aria-controls="app-sidebar"
            className="pressable -ml-1 inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <nav aria-label="Visualizações só da demonstração" className="flex flex-1 flex-wrap items-center gap-1">
            <span className="mr-1 hidden text-xs font-medium text-gray-500 sm:inline">Só na demonstração:</span>
            <NavLink
              to="/app/demo/estoque"
              className={({ isActive }) => cn(extra, isActive ? 'bg-brand-50 text-brand-800' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900')}
            >
              Movimentações de estoque
            </NavLink>
            <NavLink
              to="/app/demo/vendas"
              className={({ isActive }) => cn(extra, isActive ? 'bg-brand-50 text-brand-800' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900')}
            >
              Itens das vendas
            </NavLink>
          </nav>
          {company && (
            <div className="min-w-0 text-right">
              <p className="truncate text-sm font-semibold text-gray-900">{company.name}</p>
              <p className="hidden text-xs text-gray-500 sm:block">Loja fictícia</p>
            </div>
          )}
        </header>

        <main id="conteudo" tabIndex={-1} className="p-4 focus:outline-none sm:p-6">
          <DemoGuide />
          <Outlet />
        </main>
      </div>
    </div>
  )
}

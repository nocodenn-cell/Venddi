import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/lib/store/auth'
import { BrandMark } from '@/components/brand/BrandMark'
import {
  Home,
  LayoutDashboard,
  Package,
  Users,
  Warehouse,
  ShoppingCart,
  DollarSign,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Receipt,
  BarChart3,
  HelpCircle,
  ClipboardList,
  X,
} from 'lucide-react'

interface SidebarProps {
  isCollapsed: boolean
  onToggle: () => void
  /** Gaveta no celular/tablet (abaixo de lg). */
  isMobileOpen?: boolean
  onMobileClose?: () => void
}

const menuItems = [
  {
    section: 'Início',
    items: [
      { icon: Home, label: 'Início', path: '/app/inicio', permission: undefined },
    ]
  },
  {
    section: 'PDV',
    items: [
      { icon: ShoppingCart, label: 'Frente de Caixa', path: '/app/pdv', permission: 'sales.write' },
    ]
  },
  {
    section: 'Gestão',
    items: [
      { icon: LayoutDashboard, label: 'Painel', path: '/app/gestao', permission: 'dashboard.read' },
      { icon: Package, label: 'Produtos', path: '/app/produtos', permission: 'products.read' },
      { icon: Warehouse, label: 'Estoque', path: '/app/estoque', permission: 'stock.adjust' },
      { icon: Receipt, label: 'Vendas', path: '/app/vendas', permission: 'sales.read' },
      { icon: ClipboardList, label: 'Fechamento de Caixa', path: '/app/fechamentos', permission: 'reports.read' },
      { icon: DollarSign, label: 'Caixas', path: '/app/caixas', permission: 'cashier.read' },
    ]
  },
  {
    section: 'Administração',
    items: [
      { icon: Users, label: 'Funcionários', path: '/app/funcionarios', permission: 'users.read' },
      { icon: DollarSign, label: 'Financeiro', path: '/app/financeiro', permission: 'financial.read' },
      { icon: BarChart3, label: 'Relatórios', path: '/app/relatorios', permission: 'reports.read' },
      { icon: HelpCircle, label: 'Central de Ajuda', path: '/app/ajuda', permission: 'settings.read' },
      { icon: Settings, label: 'Hardware', path: '/app/hardware', permission: 'settings.read' },
      { icon: Settings, label: 'Configurações', path: '/app/configuracoes', permission: 'settings.read' },
    ]
  },
]

export function Sidebar({ isCollapsed, onToggle, isMobileOpen = false, onMobileClose }: SidebarProps) {
  const location = useLocation()
  const { user, logout, checkPermission } = useAuthStore()

  // No celular a gaveta sempre mostra os rótulos; "recolhido" só vale no desktop.
  const collapsed = isCollapsed && !isMobileOpen

  return (
    <aside
      id="app-sidebar"
      aria-label="Menu principal"
      className={cn(
        'fixed left-0 top-0 z-50 flex h-[100dvh] flex-col border-r border-gray-200 bg-white',
        // Gaveta móvel: transform (composição na GPU), curva de gaveta
        'transition-[transform,width] duration-300 ease-drawer motion-reduce:transition-none',
        isMobileOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full',
        'lg:translate-x-0 lg:shadow-none',
        collapsed ? 'w-72 lg:w-16' : 'w-72 lg:w-64'
      )}
    >
      {/* Header */}
      <div className={cn('flex h-16 shrink-0 items-center border-b border-gray-200 px-3', collapsed ? 'lg:justify-center' : 'justify-between')}>
        <NavLink to="/app/inicio" className={cn('rounded-lg px-1', collapsed && 'lg:hidden')} aria-label="Venddi — Início">
          <BrandMark withName />
        </NavLink>
        {collapsed && (
          <span className="hidden lg:block" aria-hidden="true">
            <BrandMark />
          </span>
        )}

        {/* Fechar gaveta (celular) */}
        <button
          type="button"
          onClick={onMobileClose}
          aria-label="Fechar menu"
          className="pressable inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900 lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Recolher / expandir (desktop) */}
      <button
        type="button"
        onClick={onToggle}
        aria-label={isCollapsed ? 'Expandir menu' : 'Recolher menu'}
        aria-expanded={!isCollapsed}
        aria-controls="app-sidebar"
        className="pressable absolute -right-3 top-[52px] z-10 hidden h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm hover:text-gray-900 lg:inline-flex"
      >
        {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto overscroll-contain px-2 py-4">
        {menuItems.map((section) => {
          const visibleItems = section.items.filter((item) => !item.permission || checkPermission(item.permission))
          if (visibleItems.length === 0) return null

          return (
            <div key={section.section} className="mb-5">
              {!collapsed ? (
                <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                  {section.section}
                </p>
              ) : (
                <div className="mx-3 mb-2 hidden h-px bg-gray-200 lg:block" aria-hidden="true" />
              )}
              <ul className="space-y-0.5">
                {visibleItems.map((item) => {
                  const isActive = location.pathname === item.path
                  const Icon = item.icon

                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        onClick={onMobileClose}
                        aria-label={collapsed ? item.label : undefined}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm',
                          'transition-[background-color,color] duration-150',
                          isActive
                            ? 'bg-brand-50 font-semibold text-brand-800'
                            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900',
                          collapsed && 'lg:justify-center'
                        )}
                      >
                        {isActive && (
                          <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-brand-600" aria-hidden="true" />
                        )}
                        <Icon
                          className={cn('h-[18px] w-[18px] shrink-0', isActive ? 'text-brand-600' : 'text-gray-500 group-hover:text-gray-700')}
                          aria-hidden="true"
                        />
                        <span className={cn(collapsed && 'lg:sr-only')}>{item.label}</span>

                        {/* Dica no modo recolhido (sem atraso de animação: é navegação frequente) */}
                        {collapsed && (
                          <span
                            role="presentation"
                            className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-xs font-medium text-white shadow-lg lg:group-hover:block lg:group-focus-visible:block"
                          >
                            {item.label}
                          </span>
                        )}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="shrink-0 border-t border-gray-200 p-2">
        {!collapsed && user && (
          <div className="mb-1 flex items-center gap-3 rounded-lg px-3 py-2">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-700"
              aria-hidden="true"
            >
              {(user.fullName || user.email || '?').trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900">{user.fullName}</p>
              <p className="truncate text-xs text-gray-500">{user.email}</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => logout().catch((err) => console.error('Falha ao sair:', err))}
          aria-label={collapsed ? 'Sair' : undefined}
          className={cn(
            'pressable flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-700',
            collapsed && 'lg:justify-center'
          )}
        >
          <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className={cn(collapsed && 'lg:sr-only')}>Sair</span>
        </button>
      </div>
    </aside>
  )
}

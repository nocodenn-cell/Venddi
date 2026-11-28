'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { BrandMark, btn } from './Button'
import { NAV } from '@/lib/site'

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname() || '/'

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  // Página atual (as âncoras da home não contam como página).
  const isCurrent = (href: string) => !href.includes('#') && href !== '/demonstracao' && (href === '/' ? pathname === '/' : pathname.startsWith(href.replace(/\/$/, '')))

  return (
    <header className="site-header sticky top-0 z-40 border-b border-transparent bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a href="/" className="rounded-lg" aria-label="Venddi — página inicial">
          <BrandMark />
        </a>

        <nav aria-label="Principal" className="hidden items-center gap-0.5 xl:flex">
          {NAV.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              aria-current={isCurrent(href) ? 'page' : undefined}
              className={`rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 ${
                isCurrent(href) ? 'text-gray-950' : 'text-gray-600'
              }`}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href="/login" className={btn({ variant: 'ghost', size: 'sm', className: 'hidden sm:inline-flex' })}>Entrar</a>
          <a href="/contato/" className={btn({ size: 'sm' })}>Agendar demonstração</a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-movel"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            className="btn h-9 w-9 text-gray-700 hover:bg-gray-100 xl:hidden"
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="menu-movel" hidden={!open} className="border-t border-gray-200 bg-white xl:hidden">
        <nav aria-label="Principal" className="mx-auto flex max-w-7xl flex-col px-4 py-3 sm:px-6">
          {NAV.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={isCurrent(href) ? 'page' : undefined}
              className="rounded-lg px-3 py-3 text-[15px] font-medium text-gray-800 hover:bg-gray-100 aria-[current=page]:bg-brand-50 aria-[current=page]:text-brand-800"
            >
              {label}
            </a>
          ))}
          <a href="/login" className="rounded-lg px-3 py-3 text-[15px] font-medium text-gray-800 hover:bg-gray-100">Entrar no sistema</a>
        </nav>
      </div>
    </header>
  )
}

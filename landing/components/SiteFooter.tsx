import { BrandMark } from './Button'

export default function SiteFooter() {
  const link = 'text-gray-600 hover:text-gray-900'
  return (
    <footer className="border-t border-gray-200 bg-white pb-20 sm:pb-0">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-start md:justify-between lg:px-8">
        <div className="max-w-xs">
          <BrandMark />
          <p className="mt-4 text-sm leading-relaxed text-gray-600">PDV e gestão para mercadinhos, mercearias e supermercados. Começamos em Pernambuco.</p>
        </div>
        <nav aria-label="Rodapé" className="grid grid-cols-2 gap-x-16 gap-y-3 text-sm sm:grid-cols-3">
          <a href="/#funcionalidades" className={link}>Funcionalidades</a>
          <a href="/demonstracao" className={link}>Demonstração</a>
          <a href="/#planos" className={link}>Planos</a>
          <a href="/mercadinhos/" className={link}>Mercadinhos</a>
          <a href="/supermercados/" className={link}>Supermercados</a>
          <a href="/precos" className={link}>Detalhes dos planos</a>
          <a href="/contato/" className={link}>Contato</a>
          <a href="/login" className={link}>Entrar no sistema</a>
          <a href="/termos/" className={link}>Termos de Uso</a>
          <a href="/privacidade/" className={link}>Política de Privacidade</a>
        </nav>
      </div>
      <div className="border-t border-gray-100">
        <p className="mx-auto max-w-7xl px-4 py-6 text-sm text-gray-500 sm:px-6 lg:px-8">© 2026 Venddi. Um produto Nature Code. Todos os direitos reservados.</p>
      </div>
    </footer>
  )
}

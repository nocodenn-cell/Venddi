import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
// Telas REAIS do app, sem alteração. No build da demo, os módulos de dados que elas importam
// (@/lib/api/*, @/lib/store/auth, @/lib/supabase) são trocados pelos de src/demo (vite.demo.config.ts).
import { PDVPage } from '@/pages/PDVPage'
import { ProductsPage } from '@/pages/ProductsPage'
import { VendasPage } from '@/pages/VendasPage'
import { CashRegisterPage } from '@/pages/CashRegisterPage'
import { FechamentoCaixaPage } from '@/pages/FechamentoCaixaPage'
import { FinancialPage } from '@/pages/FinancialPage'
import { ManagementDashboardPage } from '@/pages/ManagementDashboardPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { DemoLayout } from './ui/DemoLayout'
import { DemoHome } from './ui/DemoHome'
import { DemoSaleItemsPage, DemoStockMovementsPage, DemoUnavailablePage } from './ui/DemoExtraViews'
import { DEMO_BASE } from './ui/demoActions'

export default function DemoApp() {
  return (
    <BrowserRouter basename={DEMO_BASE}>
      <Routes>
        <Route path="/" element={<Navigate to="/app/inicio" replace />} />
        <Route path="/app" element={<DemoLayout />}>
          <Route index element={<Navigate to="/app/inicio" replace />} />
          <Route path="inicio" element={<DemoHome />} />
          <Route path="pdv" element={<PDVPage />} />
          <Route path="gestao" element={<ManagementDashboardPage />} />
          <Route path="relatorios" element={<ManagementDashboardPage />} />
          <Route path="produtos" element={<ProductsPage />} />
          {/* No app, Estoque ainda é "Em desenvolvimento": a demo mostra a mesma tela. */}
          <Route path="estoque" element={<PlaceholderPage title="Estoque" description="Controle de estoque e movimentações" />} />
          <Route path="vendas" element={<VendasPage />} />
          <Route path="fechamentos" element={<FechamentoCaixaPage />} />
          <Route path="caixas" element={<CashRegisterPage />} />
          <Route path="financeiro" element={<FinancialPage />} />
          <Route path="demo/estoque" element={<DemoStockMovementsPage />} />
          <Route path="demo/vendas" element={<DemoSaleItemsPage />} />
          <Route path="funcionarios" element={<DemoUnavailablePage title="Funcionários" />} />
          <Route path="ajuda" element={<DemoUnavailablePage title="Central de Ajuda" />} />
          <Route path="hardware" element={<DemoUnavailablePage title="Hardware" />} />
          <Route path="configuracoes" element={<DemoUnavailablePage title="Configurações" />} />
          <Route path="*" element={<Navigate to="/app/inicio" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/app/inicio" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

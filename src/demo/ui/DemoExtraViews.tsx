// Visualizações SÓ da demonstração (aprovadas como tal): o Venddi registra estes dados
// (stock_movements, itens e pagamentos de cada venda), mas o app ainda não tem tela para consultá-los.
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Info, ChevronDown, Construction } from 'lucide-react'
import { Badge, Card, CardContent, Input } from '@/components/ui'
import { db } from '../data/store'

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const dt = (iso: string) => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const METHOD: Record<string, string> = { cash: 'Dinheiro', credit_card: 'Cartão de crédito', debit_card: 'Cartão de débito', pix: 'PIX', check: 'Cheque' }
const REF: Record<string, string> = { sale: 'Venda', sale_cancellation: 'Cancelamento', stock_entry: 'Entrada', initial: 'Estoque inicial' }

function DemoOnlyNotice() {
  return (
    <p className="flex gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      Visualização da demonstração: o Venddi já registra estes dados a cada operação, mas o sistema ainda não tem esta tela de consulta.
    </p>
  )
}

export function DemoStockMovementsPage() {
  const [query, setQuery] = useState('')
  const { products, stockMovements } = db()
  const rows = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]))
    const q = query.trim().toLowerCase()
    return [...stockMovements]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((m) => ({ ...m, product: byId.get(m.productId) }))
      .filter((m) => !q || m.product?.name.toLowerCase().includes(q) || m.product?.sku.toLowerCase().includes(q))
      .slice(0, 200)
  }, [query, products, stockMovements])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Movimentações de estoque</h1>
        <p className="mt-1 text-sm text-gray-500">Entradas, vendas e cancelamentos, com o saldo depois de cada movimento.</p>
      </div>
      <DemoOnlyNotice />
      <Card>
        <CardContent className="space-y-4 pt-6">
          <Input aria-label="Filtrar por produto" placeholder="Filtrar por nome ou SKU" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Data</th>
                  <th className="py-2 pr-4 font-semibold">Produto</th>
                  <th className="py-2 pr-4 font-semibold">Origem</th>
                  <th className="py-2 pr-4 text-right font-semibold">Quantidade</th>
                  <th className="py-2 pr-4 text-right font-semibold">Saldo após</th>
                  <th className="py-2 font-semibold">Motivo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((m) => (
                  <tr key={m.id}>
                    <td className="tabular py-2.5 pr-4 text-gray-600">{dt(m.createdAt)}</td>
                    <td className="py-2.5 pr-4 font-medium text-gray-900">{m.product?.name ?? '—'}</td>
                    <td className="py-2.5 pr-4"><Badge variant={m.type === 'in' ? 'success' : 'default'}>{REF[m.referenceType]}</Badge></td>
                    <td className={`tabular py-2.5 pr-4 text-right font-semibold ${m.type === 'in' ? 'text-brand-700' : 'text-gray-900'}`}>
                      {m.type === 'in' ? '+' : '−'}{m.quantity}
                    </td>
                    <td className="tabular py-2.5 pr-4 text-right text-gray-900">{m.balanceAfter}</td>
                    <td className="py-2.5 text-gray-600">{m.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <p className="py-6 text-center text-sm text-gray-500">Nenhuma movimentação encontrada.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function DemoSaleItemsPage() {
  const { sales } = db()
  const list = useMemo(() => [...sales].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 60), [sales])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Itens das vendas</h1>
        <p className="mt-1 text-sm text-gray-500">Produtos, quantidades e pagamentos de cada venda.</p>
      </div>
      <DemoOnlyNotice />
      <ul className="space-y-2">
        {list.map((s) => (
          <li key={s.id}>
            <details className="group rounded-xl border border-gray-200 bg-white shadow-sm open:shadow-md">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 [&::-webkit-details-marker]:hidden">
                <span className="tabular w-16 font-semibold text-gray-900">#{s.saleNumber}</span>
                <span className="tabular hidden flex-1 text-sm text-gray-600 sm:block">{dt(s.createdAt)} · {s.operatorName}</span>
                <span className="flex-1 sm:hidden" />
                <Badge variant={s.status === 'cancelled' ? 'danger' : 'success'}>{s.status === 'cancelled' ? 'Cancelada' : 'Concluída'}</Badge>
                <span className="tabular w-24 text-right font-semibold text-gray-900">{brl(s.total)}</span>
                <ChevronDown className="h-4 w-4 text-gray-500 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="border-t border-gray-100 px-4 py-3 text-sm">
                <table className="w-full">
                  <thead className="text-xs uppercase tracking-wide text-gray-500">
                    <tr>
                      <th className="pb-1 text-left font-semibold">Produto</th>
                      <th className="pb-1 text-right font-semibold">Qtd.</th>
                      <th className="pb-1 text-right font-semibold">Unitário</th>
                      <th className="pb-1 text-right font-semibold">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.items.map((i) => (
                      <tr key={i.productId}>
                        <td className="py-1 text-gray-900">{i.productName}</td>
                        <td className="tabular py-1 text-right">{i.quantity}</td>
                        <td className="tabular py-1 text-right">{brl(i.unitPrice)}</td>
                        <td className="tabular py-1 text-right font-medium">{brl(i.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-gray-600">
                  Pagamento: {s.payments.map((p) => `${METHOD[p.method] ?? p.method} ${brl(p.amount)}`).join(' + ')}
                  {s.discount > 0 && ` · desconto ${brl(s.discount)}`}
                </p>
                {s.cancellationReason && <p className="mt-1 text-red-800">Motivo do cancelamento: {s.cancellationReason}</p>}
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function DemoUnavailablePage({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-xl py-10 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 ring-1 ring-gray-200">
        <Construction className="h-6 w-6 text-gray-600" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-gray-900">{title}</h1>
      <p className="mt-2 text-gray-600">
        Esta área existe no Venddi, mas fica fora da demonstração porque envolve contas, convites ou equipamentos reais.
      </p>
      <Link to="/app/inicio" className="mt-6 inline-flex font-semibold text-brand-700 hover:underline">Voltar ao início da demonstração</Link>
    </div>
  )
}

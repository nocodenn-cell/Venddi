// Ilustrações das telas reais do Venddi (mesma estrutura, rótulos e estados do app em src/pages).
// Os valores são EXEMPLOS e cada ilustração exibe a legenda "dados de exemplo".
import { Banknote, CreditCard, QrCode, Search, ScanBarcode, AlertTriangle } from 'lucide-react'

function Frame({ title, status, children, caption = 'Ilustração da tela com dados de exemplo' }: { title: string; status?: React.ReactNode; children: React.ReactNode; caption?: string }) {
  return (
    <figure className="m-0">
      <div className="overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-gray-900/10">
        <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-gray-50/80 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
            </span>
            <span className="ml-2 text-xs font-semibold text-gray-700">{title}</span>
          </div>
          {status}
        </div>
        <div className="p-4 sm:p-5">{children}</div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-gray-500">{caption}</figcaption>
    </figure>
  )
}

const pill = (tone: 'green' | 'gray' | 'amber' | 'red') =>
  ({
    green: 'bg-brand-50 text-brand-800 ring-brand-200',
    gray: 'bg-gray-100 text-gray-700 ring-gray-200',
    amber: 'bg-amber-50 text-amber-800 ring-amber-200',
    red: 'bg-red-50 text-red-800 ring-red-200',
  })[tone] + ' inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset'

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

/* ---------------- PDV (hero) ---------------- */
const cart = [
  { nome: 'Arroz tipo 1 · 5 kg', qtd: 1, preco: 27.9 },
  { nome: 'Feijão carioca · 1 kg', qtd: 2, preco: 8.49 },
  { nome: 'Café torrado · 500 g', qtd: 1, preco: 18.9 },
]
const cartTotal = cart.reduce((s, i) => s + i.qtd * i.preco, 0)

export function PdvScreen() {
  return (
    <Frame title="Frente de Caixa" status={<span className={pill('green')}>Caixa aberto</span>}>
      <div className="flex h-10 items-center gap-2 rounded-lg border border-brand-600 bg-white px-3 text-[13px] text-gray-500 shadow-[0_0_0_4px_rgb(10_132_91/0.12)]">
        <Search className="h-4 w-4 text-gray-400" aria-hidden="true" />
        <span className="min-w-0 truncate">Buscar produto (nome, SKU ou código de barras)…</span>
        <ScanBarcode className="ml-auto h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
      </div>

      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">Carrinho</p>
      <ul className="mt-2 divide-y divide-gray-100">
        {cart.map((i) => (
          <li key={i.nome} data-scan-row className="flex items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900">{i.nome}</p>
              <p className="text-xs text-gray-500 tabular-nums">{i.qtd} × {brl(i.preco)}</p>
            </div>
            <p className="text-sm font-semibold text-gray-900 tabular-nums">{brl(i.qtd * i.preco)}</p>
          </li>
        ))}
      </ul>

      <div data-scan-total className="mt-3 border-t border-gray-200 pt-3">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-gray-600">Total</span>
          <span className="text-2xl font-bold tracking-tight text-gray-900 tabular-nums">{brl(cartTotal)}</span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2" aria-label="Formas de pagamento">
          {[
            [Banknote, 'Dinheiro'],
            [CreditCard, 'Débito'],
            [CreditCard, 'Crédito'],
            [QrCode, 'PIX'],
          ].map(([Icon, label]) => {
            const I = Icon as typeof Banknote
            return (
              <span key={label as string} className="flex flex-col items-center gap-1 rounded-lg border border-gray-200 py-2 text-[11px] font-medium text-gray-700">
                <I className="h-4 w-4 text-gray-500" aria-hidden="true" />
                {label as string}
              </span>
            )
          })}
        </div>
        <span className="mt-3 flex h-11 items-center justify-center rounded-lg bg-brand-600 text-sm font-semibold text-white">
          Finalizar venda
        </span>
      </div>
    </Frame>
  )
}

/* ---------------- Caixa ---------------- */
export function CaixaScreen() {
  const linhas: [string, number, string?][] = [
    ['Valor inicial (fundo de troco)', 150],
    ['Vendas em dinheiro', 842.6],
    ['Suprimentos', 50],
    ['Sangrias', -400, 'Depósito no banco'],
  ]
  const esperado = linhas.reduce((s, [, v]) => s + v, 0)
  return (
    <Frame title="Controle de Caixa" status={<span className={pill('green')}>Aberto</span>}>
      <ul className="space-y-2.5">
        {linhas.map(([label, v, nota]) => (
          <li key={label} className="flex items-start justify-between gap-3 text-sm">
            <span className="text-gray-600">
              {label}
              {nota && <span className="block text-xs text-gray-500">Motivo: {nota}</span>}
            </span>
            <span className={`font-semibold tabular-nums ${v < 0 ? 'text-red-700' : 'text-gray-900'}`}>{brl(v)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 ring-1 ring-gray-200">
        <span className="text-sm font-semibold text-gray-800">Saldo esperado em dinheiro</span>
        <span className="text-lg font-bold text-gray-900 tabular-nums">{brl(esperado)}</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[12px] font-semibold">
        <span className="rounded-lg border border-gray-200 py-2 text-gray-700">Sangria</span>
        <span className="rounded-lg border border-gray-200 py-2 text-gray-700">Suprimento</span>
        <span className="rounded-lg bg-gray-900 py-2 text-white">Fechar caixa</span>
      </div>
    </Frame>
  )
}

/* ---------------- Estoque ---------------- */
export function EstoqueScreen() {
  const produtos = [
    { nome: 'Leite integral 1 L', sku: 'LEI-001', estoque: 48, preco: 5.49, baixo: false },
    { nome: 'Óleo de soja 900 ml', sku: 'OLE-014', estoque: 4, preco: 7.99, baixo: true },
    { nome: 'Açúcar cristal 1 kg', sku: 'ACU-003', estoque: 31, preco: 4.79, baixo: false },
    { nome: 'Sabão em pó 800 g', sku: 'SAB-022', estoque: 2, preco: 12.9, baixo: true },
  ]
  return (
    <Frame title="Produtos" status={<span className="text-[11px] font-semibold text-gray-500">4 de 4</span>}>
      <div className="-mx-1 overflow-x-auto">
        <table className="w-full min-w-[380px] text-left text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-[0.1em] text-gray-500">
              <th className="px-1 pb-2 font-semibold">Produto</th>
              <th className="px-1 pb-2 font-semibold">Estoque</th>
              <th className="px-1 pb-2 text-right font-semibold">Preço</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {produtos.map((p) => (
              <tr key={p.sku}>
                <td className="px-1 py-2.5">
                  <span className="block font-medium text-gray-900">{p.nome}</span>
                  <span className="text-xs text-gray-500">{p.sku}</span>
                </td>
                <td className="px-1 py-2.5">
                  <span className="mr-2 font-semibold tabular-nums text-gray-900">{p.estoque}</span>
                  {p.baixo && <span className={pill('amber')}>Baixo</span>}
                </td>
                <td className="px-1 py-2.5 text-right font-semibold tabular-nums text-gray-900">{brl(p.preco)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 ring-1 ring-amber-200">
        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
        2 produtos precisam de reposição
      </div>
    </Frame>
  )
}

/* ---------------- Vendas ---------------- */
export function VendasScreen() {
  const vendas = [
    { hora: '18:42', total: 63.78, ok: true, motivo: '—' },
    { hora: '18:37', total: 12.5, ok: false, motivo: 'Cliente desistiu da compra' },
    { hora: '18:31', total: 104.2, ok: true, motivo: '—' },
    { hora: '18:20', total: 9.9, ok: true, motivo: '—' },
  ]
  return (
    <Frame title="Vendas" status={<span className="text-[11px] font-semibold text-gray-500">Hoje</span>}>
      <ul className="divide-y divide-gray-100">
        {vendas.map((v) => (
          <li key={v.hora} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <div className="min-w-0">
              <p className="font-medium tabular-nums text-gray-900">{v.hora}</p>
              <p className="truncate text-xs text-gray-500">Motivo: {v.motivo}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className={pill(v.ok ? 'green' : 'red')}>{v.ok ? 'Concluída' : 'Cancelada'}</span>
              <span className={`w-20 text-right font-semibold tabular-nums ${v.ok ? 'text-gray-900' : 'text-gray-400 line-through'}`}>{brl(v.total)}</span>
            </div>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

/* ---------------- Financeiro ---------------- */
export function FinanceiroScreen() {
  const contas = [
    { desc: 'Aluguel da loja', cat: 'Aluguel', venc: '05/12', valor: 2200, st: 'Pendente' as const },
    { desc: 'Distribuidora de bebidas', cat: 'Fornecedores', venc: '28/11', valor: 1340.5, st: 'Pendente' as const },
    { desc: 'Conta de energia', cat: 'Energia', venc: '20/11', valor: 486.32, st: 'Pago' as const },
  ]
  const tone = { Pendente: 'amber', Pago: 'green' } as const
  return (
    <Frame title="Financeiro · Contas a Pagar">
      <ul className="space-y-2">
        {contas.map((c) => (
          <li key={c.desc} className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 ring-1 ring-gray-200">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900">{c.desc}</p>
              <p className="text-xs text-gray-500">{c.cat} · vence {c.venc}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-sm font-semibold tabular-nums text-gray-900">{brl(c.valor)}</span>
              <span className={pill(tone[c.st])}>{c.st}</span>
            </div>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

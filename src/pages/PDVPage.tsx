import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge, Modal } from '@/components/ui'
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, QrCode, ShoppingBag, AlertCircle, FileText, Keyboard } from 'lucide-react'
import { createSale } from '@/lib/api/sales'
import { getProducts } from '@/lib/api/products'
import { roundToCents } from '@/lib/schemas/sales'
import { getOpenCashRegister } from '@/lib/api/cashRegister'
import { emitNfceForSale } from '@/lib/api/fiscal'
import { useAuthStore } from '@/lib/store/auth'
import { v4 as uuidv4 } from 'uuid'
import { QuickProductSearch } from '@/components/QuickProductSearch'
import { useKeyboardShortcuts, KeyboardShortcutsHelp } from '@/components/KeyboardShortcuts'
import { ContinuousSaleMode } from '@/components/ContinuousSaleMode'

interface CartItem {
  id: string
  name: string
  sku: string
  price: number
  quantity: number
}

interface GridProduct {
  id: string
  name: string
  sku: string
  price: number
}

interface Payment {
  method: 'cash' | 'credit_card' | 'debit_card' | 'pix'
  amount: number
  receivedAmount?: number
  changeAmount?: number
}

function PDVSalesScreen() {
  const { user, company } = useAuthStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])
  const [cashRegisterId, setCashRegisterId] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [payments, setPayments] = useState<Payment[]>([])
  const [discountPercent, setDiscountPercent] = useState('')
  const [paymentAmountInput, setPaymentAmountInput] = useState('')
  const [cashReceivedInput, setCashReceivedInput] = useState('')
  // Chave da tentativa de venda: reaproveitada só para o mesmo carrinho e pagamento (nova tentativa não duplica).
  const saleAttempt = useRef<{ signature: string; key: string } | null>(null)
  const [lastSale, setLastSale] = useState<any>(null)
  const [fiscalStatus, setFiscalStatus] = useState<'idle' | 'emitting' | 'success' | 'error'>('idle')
  const [fiscalMessage, setFiscalMessage] = useState<string>('')
  const [continuousMode, setContinuousMode] = useState(false)
  const [continuousSalesCount, setContinuousSalesCount] = useState(0)

  // Keyboard shortcuts
  const { isModalOpen: showShortcutsHelp, setIsModalOpen: setShowShortcutsHelp } = useKeyboardShortcuts({
    onQuickSale: () => {
      if (cart.length > 0) {
        setShowPaymentModal(true)
      }
    },
    onSearch: () => {
      // Focus on search input
      const searchInput = document.querySelector('input[placeholder*="Buscar"]') as HTMLInputElement
      if (searchInput) {
        searchInput.focus()
      }
    },
    onPayment: () => {
      if (cart.length > 0) {
        setShowPaymentModal(true)
      }
    },
    onFinish: () => {
      if (cart.length > 0 && !showPaymentModal) {
        setShowPaymentModal(true)
      }
    },
    onCancel: () => {
      if (showPaymentModal) {
        setShowPaymentModal(false)
      } else if (cart.length > 0) {
        setCart([])
      }
    },
    enabled: true,
  })

  // Check if cash register is open
  useEffect(() => {
    const checkCashRegister = async () => {
      if (!user) return
      
      try {
        const openRegister = await getOpenCashRegister(user.id)
        if (openRegister) {
          setCashRegisterId(openRegister.id)
        } else {
          setCashRegisterId(null)
        }
      } catch (err) {
        console.error('Error checking cash register:', err)
      }
    }
    
    checkCashRegister()
  }, [user])

  // Grade de atalho: produtos ativos do catálogo da loja (antes eram 5 produtos fixos de teste).
  const [products, setProducts] = useState<GridProduct[]>([])
  const [productsError, setProductsError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    getProducts({ isActive: true }, { page: 1, pageSize: 60 })
      .then(({ data }) => {
        if (!active) return
        setProducts(data.map((p) => ({ id: p.id, name: p.name, sku: p.sku, price: p.sellPrice })))
        setProductsError(null)
      })
      .catch(() => active && setProductsError('Não foi possível carregar os produtos. Use a busca acima.'))
    return () => {
      active = false
    }
  }, [])

  const addToCart = (product: GridProduct) => {
    const existingItem = cart.find(item => item.id === product.id)
    if (existingItem) {
      setCart(cart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart([...cart, { ...product, quantity: 1 }])
    }
  }

  const updateQuantity = (id: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQuantity = item.quantity + delta
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : item
      }
      return item
    }).filter(item => item.quantity > 0))
  }

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id))
  }

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const itemCount = cart.reduce((n, item) => n + item.quantity, 0)

  // Desconto: até 5% do subtotal, só com pagamento em dinheiro, sem autorização do gerente
  const MAX_DISCOUNT_PERCENT = 5
  const discountPct = Number(discountPercent) || 0
  const discountInvalid = discountPct < 0 || discountPct > MAX_DISCOUNT_PERCENT
  const discountValue = discountInvalid ? 0 : roundToCents(total * discountPct / 100)
  const amountDue = roundToCents(total - discountValue)
  const hasNonCashPayment = payments.some(p => p.method !== 'cash')
  const paidTotal = roundToCents(payments.reduce((sum, p) => sum + p.amount, 0))
  const changeDue = roundToCents(payments.reduce((sum, p) => sum + (p.changeAmount ?? 0), 0))

  const keyForSale = (signature: string): string => {
    const current = saleAttempt.current
    if (current && current.signature === signature) return current.key
    const next = { signature, key: uuidv4() }
    saleAttempt.current = next
    return next.key
  }

  // Adiciona uma forma de pagamento. Sem valor digitado, cobra o restante; com valor, cobra no máximo o restante.
  // Em dinheiro, o troco é o valor recebido menos o valor cobrado nesta forma.
  const addPayment = (method: Payment['method']) => {
    const remaining = roundToCents(amountDue - paidTotal)
    if (remaining <= 0) return

    const typed = paymentAmountInput.trim() === '' ? remaining : roundToCents(Number(paymentAmountInput.replace(',', '.')))
    if (!Number.isFinite(typed) || typed <= 0) {
      setError('Valor da forma de pagamento inválido')
      return
    }
    if (typed > remaining) {
      setError(`Valor maior que o restante (R$ ${remaining.toFixed(2)})`)
      return
    }

    if (method === 'cash') {
      const received = cashReceivedInput.trim() === '' ? typed : roundToCents(Number(cashReceivedInput.replace(',', '.')))
      if (!Number.isFinite(received) || received < typed) {
        setError('Valor recebido menor que o valor cobrado em dinheiro')
        return
      }
      setPayments([...payments, { method, amount: typed, receivedAmount: received, changeAmount: roundToCents(received - typed) }])
      setCashReceivedInput('')
    } else {
      setPayments([...payments, { method, amount: typed }])
    }
    setPaymentAmountInput('')
    setError(null)
  }

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-4 pb-24 lg:h-[calc(100vh-4rem)] lg:flex-row lg:pb-0">
      {/* Left Side - Products */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header with Continuous Mode and Shortcuts */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <ContinuousSaleMode
            isActive={continuousMode}
            onToggle={() => setContinuousMode(!continuousMode)}
            salesCount={continuousSalesCount}
          />
          <button
            type="button"
            onClick={() => setShowShortcutsHelp(true)}
            className="pressable hidden items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 sm:flex"
            title="Atalhos de teclado (Shift + ?)"
          >
            <Keyboard className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">Atalhos</span>
          </button>
        </div>

        {/* Quick Product Search */}
        <div className="mb-4">
          <QuickProductSearch
            onProductSelect={(product) => {
              addToCart({
                id: product.id,
                name: product.name,
                sku: product.sku,
                price: product.sellPrice,
              })
            }}
            autoFocus={!continuousMode}
          />
        </div>

        <div className="lg:flex-1 lg:overflow-y-auto">
          {productsError && (
            <p role="alert" className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{productsError}</p>
          )}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => (
              <button
                type="button"
                key={product.id}
                onClick={() => addToCart(product)}
                aria-label={`Adicionar ${product.name} ao carrinho`}
                className="pressable flex flex-col rounded-xl border border-gray-200 bg-white p-3 text-left hover:border-brand-600 hover:shadow-md sm:p-4"
              >
                <div className="mb-2 flex h-12 w-full items-center justify-center rounded-lg bg-brand-100 sm:mb-3 sm:h-20">
                  <ShoppingBag className="h-6 w-6 text-brand-600 sm:h-8 sm:w-8" aria-hidden="true" />
                </div>
                <h3 className="mb-1 line-clamp-2 text-sm font-semibold text-gray-900">{product.name}</h3>
                <p className="mb-2 text-xs text-gray-500">{product.sku}</p>
                <p className="mt-auto text-base font-bold text-brand-600 tabular sm:text-lg">
                  R$ {product.price.toFixed(2)}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Cart */}
      <section id="pdv-carrinho" aria-label="Carrinho" className="flex w-full shrink-0 scroll-mt-4 flex-col rounded-xl border border-gray-200 bg-white lg:w-96 lg:rounded-none lg:border-y-0 lg:border-r-0">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Carrinho</h2>
          <p className="text-sm text-gray-500">{cart.length} {cart.length === 1 ? 'item' : 'itens'}</p>
        </div>

        <div className="p-4 lg:flex-1 lg:overflow-y-auto">
          {cart.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Carrinho vazio</p>
              <p className="text-sm text-gray-400 mt-1">Adicione produtos para começar</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div key={item.id} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 text-sm">{item.name}</h4>
                      <p className="text-xs text-gray-500">{item.sku}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remover ${item.name}`}
                      className="pressable -m-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label={`Diminuir quantidade de ${item.name}`}
                        className="pressable flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white hover:bg-gray-100 lg:h-7 lg:w-7"
                      >
                        <Minus className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center font-medium tabular">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label={`Aumentar quantidade de ${item.name}`}
                        className="pressable flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white hover:bg-gray-100 lg:h-7 lg:w-7"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="font-bold text-brand-600">
                      R$ {(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-gray-900">Total</span>
            <span className="text-2xl font-bold text-brand-600">
              R$ {total.toFixed(2)}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" className="flex flex-col gap-1 h-auto py-3">
              <Banknote className="h-5 w-5" />
              <span className="text-xs">Dinheiro</span>
            </Button>
            <Button variant="outline" className="flex flex-col gap-1 h-auto py-3">
              <CreditCard className="h-5 w-5" />
              <span className="text-xs">Cartão</span>
            </Button>
            <Button variant="outline" className="flex flex-col gap-1 h-auto py-3">
              <QrCode className="h-5 w-5" />
              <span className="text-xs">PIX</span>
            </Button>
          </div>

          <Button 
            size="lg" 
            className="w-full"
            disabled={cart.length === 0 || !cashRegisterId}
            onClick={() => setShowPaymentModal(true)}
          >
            Finalizar Venda
          </Button>
        </div>
      </section>

      {/* Celular/tablet: total e "Finalizar" sempre à mão, sem rolar até o carrinho */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <a href="#pdv-carrinho" className="min-w-0 flex-1 rounded-lg">
            <span className="block text-xs text-gray-500">
              {itemCount} {itemCount === 1 ? 'unidade' : 'unidades'} · ver carrinho
            </span>
            <span className="block text-xl font-bold text-gray-900 tabular">R$ {total.toFixed(2)}</span>
          </a>
          <Button
            size="lg"
            disabled={cart.length === 0 || !cashRegisterId}
            onClick={() => setShowPaymentModal(true)}
          >
            Finalizar Venda
          </Button>
        </div>
      </div>

      {/* Payment Modal */}
      <Modal
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false)
          setPayments([])
          setDiscountPercent('')
        }}
        title="Finalizar Venda"
        description={`Total: R$ ${amountDue.toFixed(2)}`}
      >
        <div className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!cashRegisterId && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-700">
              <AlertCircle className="h-4 w-4 inline mr-2" />
              Abra o caixa antes de realizar vendas
            </div>
          )}

          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Desconto (até 5%, só em dinheiro)</h4>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={0}
                max={MAX_DISCOUNT_PERCENT}
                step="0.5"
                placeholder="0"
                value={discountPercent}
                onChange={(e) => {
                  setDiscountPercent(e.target.value)
                  setPayments([])
                }}
                disabled={hasNonCashPayment}
                className="w-24"
              />
              <span className="text-sm text-gray-600">% = − R$ {discountValue.toFixed(2)}</span>
            </div>
            {discountInvalid && (
              <p className="text-xs text-red-600">Desconto máximo de 5% sem autorização do gerente</p>
            )}
            {hasNonCashPayment && (
              <p className="text-xs text-gray-500">Remova os pagamentos que não são em dinheiro para aplicar desconto</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Input
                label="Valor desta forma (vazio = restante)"
                type="number"
                step="0.01"
                value={paymentAmountInput}
                onChange={(e) => setPaymentAmountInput(e.target.value)}
              />
              <Input
                label="Valor recebido em dinheiro (opcional)"
                type="number"
                step="0.01"
                value={cashReceivedInput}
                onChange={(e) => setCashReceivedInput(e.target.value)}
              />
            </div>
            <h4 className="font-semibold text-sm">Formas de Pagamento</h4>
            
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  addPayment('cash')
                }}
                disabled={payments.reduce((sum, p) => sum + p.amount, 0) >= amountDue}
              >
                <Banknote className="h-4 w-4 mr-2" />
                Dinheiro
              </Button>
              
              <Button
                variant="outline"
                onClick={() => {
                  addPayment('credit_card')
                }}
                disabled={payments.reduce((sum, p) => sum + p.amount, 0) >= amountDue || discountPct > 0}
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Cartão
              </Button>
              
              <Button
                variant="outline"
                onClick={() => {
                  addPayment('debit_card')
                }}
                disabled={payments.reduce((sum, p) => sum + p.amount, 0) >= amountDue || discountPct > 0}
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Débito
              </Button>
              
              <Button
                variant="outline"
                onClick={() => {
                  addPayment('pix')
                }}
                disabled={payments.reduce((sum, p) => sum + p.amount, 0) >= amountDue || discountPct > 0}
              >
                <QrCode className="h-4 w-4 mr-2" />
                PIX
              </Button>
            </div>
          </div>

          {payments.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Pagamentos Adicionados</h4>
              {payments.map((payment, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm">
                    {payment.method === 'cash' && 'Dinheiro'}
                    {payment.method === 'credit_card' && 'Cartão de Crédito'}
                    {payment.method === 'debit_card' && 'Cartão de Débito'}
                    {payment.method === 'pix' && 'PIX'}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">R$ {payment.amount.toFixed(2)}</span>
                    <button
                      onClick={() => setPayments(payments.filter((_, i) => i !== index))}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
              
              <div className="flex justify-between pt-2 border-t">
                <span className="font-semibold">Total Pago:</span>
                <span className="font-semibold text-brand-600">
                  R$ {payments.reduce((sum, p) => sum + p.amount, 0).toFixed(2)}
                </span>
              </div>
              
              {amountDue - paidTotal > 0.005 && (
                <div className="text-sm text-red-600">
                  Faltam R$ {(amountDue - paidTotal).toFixed(2)}
                </div>
              )}
              
              {changeDue > 0 && (
                <div className="text-sm text-amber-600">
                  Troco: R$ {changeDue.toFixed(2)}
                </div>
              )}
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowPaymentModal(false)
                setPayments([])
                setError(null)
              }}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={async () => {
                if (!user || !cashRegisterId) return
                
                if (discountInvalid) {
                  setError('Desconto máximo de 5% sem autorização do gerente')
                  return
                }
                if (discountValue > 0 && hasNonCashPayment) {
                  setError('Venda com desconto só pode ser paga em dinheiro')
                  return
                }

                const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
                if (Math.abs(totalPaid - amountDue) > 0.01) {
                  setError('Total dos pagamentos não corresponde ao total da venda')
                  return
                }

                setIsProcessing(true)
                setError(null)

                try {
                  // Step 1: Create sale
                  const sale = await createSale({
                    idempotencyKey: keyForSale(JSON.stringify({
                      items: cart.map(item => [item.id, item.quantity, item.price]),
                      payments: payments.map(p => [p.method, p.amount]),
                      discount: discountValue,
                    })),
                    companyId: company?.id ?? '',
                    items: cart.map(item => ({
                      productId: item.id,
                      productName: item.name,
                      quantity: item.quantity,
                      unitPrice: item.price,
                      discount: 0,
                      subtotal: item.price * item.quantity,
                    })),
                    payments: payments.map(p => ({
                      method: p.method,
                      amount: p.amount,
                      installments: 1,
                      receivedAmount: p.receivedAmount,
                      changeAmount: p.changeAmount || 0,
                    })),
                    operatorId: user.id,
                    operatorName: user.fullName,
                    cashRegisterId,
                    discount: discountValue,
                    additionalExpenses: 0,
                  })

                  setLastSale(sale)
                  saleAttempt.current = null

                  // Step 2: Fiscal emission DISABLED (Feature Flag: FISCAL_ENABLED = false)
                  // Module frozen per founder decision - will be re-enabled in future phase
                  setFiscalStatus('idle')
                  setFiscalMessage('')

                  // Handle continuous mode
                  if (continuousMode) {
                    setContinuousSalesCount(prev => prev + 1)
                    setPayments([])
                    setDiscountPercent('')
                    setShowPaymentModal(false)
                    // Keep cart for continuous sales
                  } else {
                    setCart([])
                    setPayments([])
                    setDiscountPercent('')
                    setShowPaymentModal(false)
                  }
                  
                  // Show success message
                  const fiscalInfo = fiscalStatus === 'success' ? '\n\n✅ NFC-e emitida com sucesso!' : 
                                   fiscalStatus === 'error' ? '\n\n⚠️ Venda registrada, mas NFC-e pendente.' : 
                                   '\n\nℹ️ NFC-e não configurada.'
                  alert(`Venda #${sale.saleNumber} finalizada com sucesso!\nTotal: R$ ${sale.total.toFixed(2)}${fiscalInfo}`)
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Erro ao finalizar venda')
                } finally {
                  setIsProcessing(false)
                }
              }}
              disabled={
                isProcessing ||
                !cashRegisterId ||
                payments.length === 0 ||
                Math.abs(paidTotal - amountDue) > 0.01
              }
              className="flex-1"
            >
              {isProcessing ? 'Processando...' : 'Confirmar Venda'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Keyboard Shortcuts Help Modal */}
      <KeyboardShortcutsHelp
        isOpen={showShortcutsHelp}
        onClose={() => setShowShortcutsHelp(false)}
      />
    </div>
  )
}

// PDV fechado por padrão: a tela de venda só aparece depois que o operador abre o PDV.
// Ao sair da tela (ou clicar em Fechar), ele volta a ficar fechado.
export function PDVPage() {
  const { user } = useAuthStore()
  const [pdvOpen, setPdvOpen] = useState(false)
  const [caixaAberto, setCaixaAberto] = useState<boolean | null>(null)

  useEffect(() => {
    let active = true
    const check = async () => {
      if (!user) return
      try {
        const register = await getOpenCashRegister(user.id)
        if (active) setCaixaAberto(!!register)
      } catch {
        if (active) setCaixaAberto(false)
      }
    }
    check()
    return () => {
      active = false
    }
  }, [user])

  if (caixaAberto === null) {
    return <div className="p-6 text-sm text-gray-500">Verificando caixa...</div>
  }

  if (!pdvOpen) {
    return (
      <Card className="max-w-xl mx-auto mt-8">
        <CardHeader>
          <CardTitle>PDV fechado</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600">
            O ponto de venda só abre quando você precisa vender. Use o menu para outras funções.
          </p>
          {caixaAberto ? (
            <Button onClick={() => setPdvOpen(true)}>Abrir PDV</Button>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-amber-700">Abra o caixa antes de vender.</p>
              <Link to="/app/caixas" className="text-sm font-medium text-brand-600 hover:underline">
                Ir para Caixas
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div>
      <div className="flex justify-end mb-3">
        <Button variant="outline" onClick={() => setPdvOpen(false)}>
          Fechar PDV
        </Button>
      </div>
      <PDVSalesScreen />
    </div>
  )
}

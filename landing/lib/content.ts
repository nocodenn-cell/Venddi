// Conteúdo comercial da landing.
// Regra de fidelidade: tudo aqui descreve funcionalidades que existem no app (src/).
// Valores em telas ilustrativas são exemplos e aparecem rotulados como tal na página.

export const dores = [
  {
    dor: 'Fila no caixa porque o sistema é lento ou complicado',
    solucao: 'PDV com leitor de código de barras, busca por nome, SKU ou código e atalhos de teclado.',
  },
  {
    dor: 'Não saber quanto vendeu nem quanto sobrou no fim do dia',
    solucao: 'Fechamento por caixa com vendas por forma de pagamento e saldo esperado em dinheiro.',
  },
  {
    dor: 'Produto acabando sem ninguém perceber',
    solucao: 'Alerta de estoque baixo e entrada de mercadoria registrada com quantidade e nota.',
  },
  {
    dor: 'Fechamento de caixa no caderno, com diferença que ninguém explica',
    solucao: 'Sangria, suprimento e valor contado no fechamento ficam registrados por operador.',
  },
] as const

export type ModuleKey = 'pdv' | 'estoque' | 'vendas' | 'financeiro'

export const modulos: {
  key: ModuleKey
  tab: string
  titulo: string
  resumo: string
  itens: string[]
}[] = [
  {
    key: 'pdv',
    tab: 'PDV e caixa',
    titulo: 'Frente de caixa feita para o balcão',
    resumo: 'O operador abre o caixa, passa os produtos no leitor e recebe do jeito que o cliente quiser. O PDV só libera vendas com o caixa aberto.',
    itens: [
      'Leitor de código de barras e busca por nome, SKU ou código',
      'Dinheiro, cartão de débito, crédito ou PIX — inclusive combinados na mesma venda',
      'Desconto de até 5%, somente no pagamento em dinheiro',
      'Modo de venda contínua e atalhos de teclado',
      'Abertura com fundo de troco, sangria e suprimento com motivo',
    ],
  },
  {
    key: 'estoque',
    tab: 'Estoque',
    titulo: 'Produtos e estoque sem planilha paralela',
    resumo: 'Cadastre o catálogo, registre a mercadoria que chegou e saiba o que está acabando antes de faltar na gôndola.',
    itens: [
      'Cadastro com SKU, código de barras, preço e status ativo ou inativo',
      'Entrada de estoque com quantidade recebida e nota (ex.: Compra NF 1234)',
      'Alerta de estoque baixo',
      'Baixa automática a cada venda, que recusa vender acima do saldo',
    ],
  },
  {
    key: 'vendas',
    tab: 'Vendas',
    titulo: 'Cada venda registrada, cada cancelamento explicado',
    resumo: 'Acompanhe o histórico do período e feche o caixa com os números conferidos por forma de pagamento.',
    itens: [
      'Histórico por período com situação concluída ou cancelada',
      'Cancelamento só com motivo informado, que fica no histórico',
      'Fechamento por caixa e operador: fundo inicial, sangrias, suprimentos e estornos',
      'Painel de gestão com faturamento, ticket médio e cancelamentos',
    ],
  },
  {
    key: 'financeiro',
    tab: 'Financeiro',
    titulo: 'Contas a pagar e a receber no mesmo sistema do caixa',
    resumo: 'Organize vencimentos e pagamentos da loja sem caderno, com acesso restrito a quem pode ver.',
    itens: [
      'Contas a pagar e a receber com categoria e vencimento',
      'Situação pendente ou paga, com registro do pagamento',
      'Filtro por tipo (a pagar ou a receber) e por situação',
      'Operador de caixa não acessa o financeiro: permissão por função',
    ],
  },
]

export const passos = [
  { titulo: 'Abrir o caixa', texto: 'O operador informa o fundo de troco. Sem caixa aberto, o PDV não vende.' },
  { titulo: 'Vender', texto: 'Produtos no leitor de código de barras; pagamento em dinheiro, cartão ou PIX.' },
  { titulo: 'Sangria e suprimento', texto: 'Retirar ou reforçar o dinheiro da gaveta sempre com valor e motivo.' },
  { titulo: 'Fechar e conferir', texto: 'O valor contado é comparado com o saldo esperado em dinheiro.' },
  { titulo: 'Acompanhar', texto: 'Vendas, cancelamentos e contas da loja no painel de gestão.' },
] as const

export const confianca = [
  { titulo: 'Permissão por função', texto: 'Dono, administrador, gerente, operador de caixa e vendedor veem só o que precisam.' },
  { titulo: 'Dados separados por loja', texto: 'Cada empresa acessa apenas os próprios registros.' },
  { titulo: 'Equipe por convite', texto: 'Funcionários entram por convite e criam a própria senha.' },
  { titulo: 'Sem instalação', texto: 'Roda no navegador, no computador que a loja já tem.' },
] as const

export const planos = [['Básico', 79], ['Profissional', 149], ['Premium', 249]] as const

export const faq = [
  ['Preciso de cartão para testar?', 'Não. Você preenche o formulário e nossa equipe libera o teste grátis por 15 dias.'],
  ['Funciona no computador que já tenho?', 'Sim, o Venddi roda no navegador.'],
  ['Funciona com leitor de código de barras?', 'Sim, o PDV aceita leitor de código de barras.'],
  ['Atendem fora de Camaragibe e Recife?', 'Sim. Começamos em Pernambuco e atendemos lojas de todo o Brasil.'],
] as const

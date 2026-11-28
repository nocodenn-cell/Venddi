// Módulos que a demonstração NÃO executa: fiscal (sem documentos fiscais), assinatura,
// funcionários e autenticação real. Cada função falha de forma explícita ou devolve "vazio".
export const DEMO_BLOCKED_MESSAGE = 'Indisponível na demonstração. Nenhum dado real é acessado.'

export function blocked(): never {
  throw new Error(DEMO_BLOCKED_MESSAGE)
}

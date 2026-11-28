import type { Metadata, Viewport } from 'next'
import { KEYWORDS, SITE_URL } from '@/lib/site'
import './globals.css'
import Tracking from './Tracking'

const title = 'Venddi · Sistema PDV e frente de caixa para loja em Camaragibe, Recife e PE'
const description = 'PDV e gestão para mercadinhos e lojas: frente de caixa com leitor de código de barras, fechamento de caixa conferido, estoque, vendas e financeiro. Teste grátis por 15 dias.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title, description, keywords: KEYWORDS,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'pt_BR', url: SITE_URL, siteName: 'Venddi', title, description },
  twitter: { card: 'summary_large_image', title, description },
  robots: { index: true, follow: true },
  // Google Search Console (meta tag). Defina NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION na Vercel.
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } } : {}),
}

export const viewport: Viewport = { themeColor: '#0a845b' }

// Marca o documento para animar (antes da primeira pintura) só quando o usuário
// não pediu menos movimento. Sem esta classe, nenhum conteúdo começa escondido.
const motionFlag = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion-ok')}catch(e){}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
      </head>
      <body>{children}<Tracking /></body>
    </html>
  )
}

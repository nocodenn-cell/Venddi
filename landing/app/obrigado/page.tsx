import type { Metadata } from 'next'
import Thanks from './Thanks'
import { BrandMark } from '@/components/Button'
export const metadata: Metadata = { title: 'Obrigado · Venddi', robots: { index: false, follow: false } }
export default function Page() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12">
      <a href="/" className="mb-8 rounded-lg" aria-label="Venddi — página inicial"><BrandMark /></a>
      <div className="w-full max-w-md"><Thanks /></div>
    </main>
  )
}

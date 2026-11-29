// Build da DEMONSTRAÇÃO pública (/demonstracao), separado do app.
// Reaproveita as telas reais (src/pages, src/components) e troca, só neste build, os módulos de
// dados e autenticação pelos de src/demo: dados fictícios em memória, sem Supabase, sem rede.
// Ordem importa: as trocas exatas vêm antes do alias genérico "@".
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

const src = (p: string) => path.resolve(__dirname, 'src', p)
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\/@-]/g, '\\$&')

const swaps: Record<string, string> = {
  '@/lib/supabase': src('demo/lib/supabase.ts'),
  '@/lib/store/auth': src('demo/lib/authStore.ts'),
  '@/lib/services/auth': src('demo/lib/authService.ts'),
  '@/lib/api/products': src('demo/api/products.ts'),
  '@/lib/api/sales': src('demo/api/sales.ts'),
  '@/lib/api/cashRegister': src('demo/api/cashRegister.ts'),
  '@/lib/api/financial': src('demo/api/financial.ts'),
  '@/lib/api/fiscal': src('demo/api/fiscal.ts'),
  '@/lib/api/subscription': src('demo/api/subscription.ts'),
  '@/lib/api/employees': src('demo/api/employees.ts'),
}

/** No dev, /demonstracao/qualquer/rota devolve o index da demo (o SPA do app não é servido aqui). */
function demoFallback(): Plugin {
  return {
    name: 'venddi-demo-fallback',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url ?? ''
        if (url.startsWith('/demonstracao') && !path.extname(url.split('?')[0])) req.url = '/demonstracao/index.html'
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), demoFallback()],
  // Nenhuma variável VITE_* (ex.: URL e chave do Supabase) é exposta ao pacote da demo.
  envPrefix: 'VENDDI_DEMO_PUBLIC_',
  resolve: {
    alias: [
      ...Object.entries(swaps).map(([find, replacement]) => ({
        find: new RegExp(`^${escapeRegExp(find)}$`),
        replacement,
      })),
      { find: '@', replacement: path.resolve(__dirname, './src') },
    ],
  },
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    assetsDir: 'demonstracao/assets',
    rollupOptions: { input: path.resolve(__dirname, 'demonstracao/index.html') },
  },
  server: { host: '0.0.0.0', port: 3200, strictPort: true, open: false },
})

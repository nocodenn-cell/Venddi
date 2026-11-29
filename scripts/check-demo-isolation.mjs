// Verificação de isolamento da demonstração (roda no build: npm run build / build:demo).
// Falha o build se o pacote público da demo contiver qualquer sinal de acesso a dados reais.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const dir = 'dist/demonstracao'
if (!existsSync(join(dir, 'index.html'))) {
  console.error(`[demo-isolation] ${dir}/index.html não encontrado. Rode o build da demo antes.`)
  process.exit(1)
}

const files = []
const walk = (d) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : files.push(join(d, f))))
walk(dir)

const forbidden = [
  'supabase.co', // URL de projeto Supabase
  '/auth/v1', // API de autenticação do Supabase
  '/rest/v1', // API REST (PostgREST) do Supabase
  'GoTrueClient', // cliente de autenticação do supabase-js
  'PostgrestClient', // cliente de banco do supabase-js
  'venddi-auth', // chave da sessão do app real no navegador
  'VITE_SUPABASE', // nomes das variáveis do projeto
  'focusnfe', // provedor fiscal
]

// Valores reais das variáveis, se existirem neste ambiente (CI/Vercel ou .env local).
const envValues = []
for (const k of ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']) if (process.env[k]) envValues.push(process.env[k])
if (existsSync('.env')) {
  for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*VITE_SUPABASE_(URL|ANON_KEY)\s*=\s*(.+?)\s*$/)
    if (m && m[2]) envValues.push(m[2].replace(/^['"]|['"]$/g, ''))
  }
}

const problems = []
for (const f of files.filter((f) => /\.(js|html|css|map)$/.test(f))) {
  const text = readFileSync(f, 'utf8')
  for (const needle of forbidden) if (text.toLowerCase().includes(needle.toLowerCase())) problems.push(`${f}: contém "${needle}"`)
  for (const v of envValues) if (v.length > 8 && text.includes(v)) problems.push(`${f}: contém o valor de uma variável do Supabase`)
}

if (problems.length) {
  console.error('[demo-isolation] FALHOU — o pacote da demonstração não pode acessar dados reais:')
  for (const p of problems) console.error('  - ' + p)
  process.exit(1)
}
console.log(`[demo-isolation] OK — ${files.length} arquivos verificados em ${dir}, nenhum acesso a Supabase, sessão real ou fiscal.`)

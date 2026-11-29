// Demonstração: substitui src/lib/supabase.ts no build da demo.
// NÃO importa @supabase/supabase-js e NÃO lê VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY:
// o pacote da demo não tem como falar com nenhum projeto Supabase.
import type * as Real from '@/lib/supabase'

export const isSupabaseConfigured = false
export const isSupabaseConfigMissingInProduction = false
export const supabase = null as typeof Real.supabase
export function getSupabase(): ReturnType<typeof Real.getSupabase> {
  return null
}
export function isMockMode(): boolean {
  return true
}

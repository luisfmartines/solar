import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const chave = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

if (!url || !chave) {
  console.warn('Supabase desligado: defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env.')
}

/** null quando as variáveis de ambiente não existem: o app segue funcionando só com a fila local. */
export const supabase = url && chave ? createClient(url, chave) : null

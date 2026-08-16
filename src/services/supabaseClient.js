// Cliente Supabase do Freire Club.
//
// As credenciais vêm de variáveis de ambiente (definidas no arquivo `.env`
// localmente, ou nas configurações do projeto na Vercel). Elas NUNCA devem
// ser escritas diretamente no código.
//
// Se as variáveis não estiverem configuradas, `supabase` fica como `null` e
// o restante do app cai automaticamente para os fallbacks (veja storage.js).

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

if (!isSupabaseConfigured && typeof window !== "undefined") {
  // Aviso só no console — não deve travar o app nem aparecer para o cliente.
  console.warn(
    "[Freire Club] Supabase não configurado (faltam VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). " +
      "O catálogo vai usar armazenamento local do navegador até isso ser configurado."
  );
}

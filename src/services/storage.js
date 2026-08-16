// Camada de armazenamento do Freire Club.
//
// Ordem de prioridade para ler/escrever cada chave:
//   1. `window.storage` — só existe no ambiente original onde o app foi
//      criado. Mantido por compatibilidade.
//   2. Supabase — banco de dados real e compartilhado. É o que faz o
//      catálogo aparecer igual em qualquer dispositivo (celular, notebook,
//      etc). Ativado automaticamente quando VITE_SUPABASE_URL e
//      VITE_SUPABASE_ANON_KEY estão configurados (veja supabaseClient.js).
//   3. `localStorage` do navegador — último recurso, usado só se o Supabase
//      ainda não foi configurado ou se uma chamada falhar (ex: sem
//      internet). Nesse caso os dados ficam isolados por dispositivo.
//
// O resto do app nunca precisa saber qual dessas camadas está sendo usada.

import { supabase, isSupabaseConfigured } from "./supabaseClient";

const PRODUCTS_KEY = "freireclub:products";
const CONFIG_KEY = "freireclub:config";
const galleryKey = (id) => `freireclub:gallery:${id}`;

// Nome da tabela no Supabase. Guardamos tudo como pares chave/valor (o
// valor é sempre uma string JSON) para não precisar mudar o schema toda
// vez que um novo tipo de dado for adicionado — o mesmo padrão que já
// existia com window.storage/localStorage.
const TABLE = "freireclub_kv";

function hasWindowStorage() {
  return (
    typeof window !== "undefined" &&
    window.storage &&
    typeof window.storage.get === "function" &&
    typeof window.storage.set === "function"
  );
}

function hasLocalStorage() {
  if (typeof window === "undefined" || !window.localStorage) return false;
  try {
    const testKey = "__freireclub_test__";
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return true;
  } catch (e) {
    return false;
  }
}

async function supabaseGet(key) {
  const { data, error } = await supabase
    .from(TABLE)
    .select("value")
    .eq("key", key)
    .maybeSingle();
  if (error) throw error;
  return data ? data.value : null;
}

async function supabaseSet(key, value) {
  const { error } = await supabase
    .from(TABLE)
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw error;
  return true;
}

async function supabaseDelete(key) {
  const { error } = await supabase.from(TABLE).delete().eq("key", key);
  if (error) throw error;
  return true;
}

async function rawGet(key) {
  if (hasWindowStorage()) {
    try {
      const result = await window.storage.get(key, true);
      return result ? result.value : null;
    } catch (e) {
      // cai para o próximo nível
    }
  }
  if (isSupabaseConfigured) {
    try {
      return await supabaseGet(key);
    } catch (e) {
      console.error("[Freire Club] Falha ao ler do Supabase, usando localStorage:", e);
    }
  }
  if (hasLocalStorage()) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }
  return null;
}

async function rawSet(key, value) {
  if (hasWindowStorage()) {
    try {
      const result = await window.storage.set(key, value, true);
      if (result) return true;
    } catch (e) {
      // segue para o fallback
    }
  }
  if (isSupabaseConfigured) {
    try {
      return await supabaseSet(key, value);
    } catch (e) {
      console.error("[Freire Club] Falha ao salvar no Supabase, usando localStorage:", e);
    }
  }
  if (hasLocalStorage()) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  }
  return false;
}

async function rawDelete(key) {
  if (hasWindowStorage()) {
    try {
      const result = await window.storage.delete(key, true);
      if (result) return true;
    } catch (e) {
      // segue para o fallback
    }
  }
  if (isSupabaseConfigured) {
    try {
      return await supabaseDelete(key);
    } catch (e) {
      console.error("[Freire Club] Falha ao excluir no Supabase, usando localStorage:", e);
    }
  }
  if (hasLocalStorage()) {
    try {
      window.localStorage.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  }
  return false;
}

function safeParse(value, fallback) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch (e) {
    return fallback;
  }
}

/** Retorna a lista de produtos salva (ou [] se não houver nada ainda). */
export async function getProducts() {
  const value = await rawGet(PRODUCTS_KEY);
  return safeParse(value, []);
}

/** Salva a lista de produtos. Retorna true/false conforme sucesso. */
export async function saveProducts(list) {
  return rawSet(PRODUCTS_KEY, JSON.stringify(list));
}

/** Retorna as configurações da loja salvas (ou null se não houver nada ainda). */
export async function getConfig() {
  const value = await rawGet(CONFIG_KEY);
  return safeParse(value, null);
}

/** Salva as configurações da loja. Retorna true/false conforme sucesso. */
export async function saveConfig(cfg) {
  return rawSet(CONFIG_KEY, JSON.stringify(cfg));
}

/** Retorna a galeria de fotos de um produto (ou [] se não houver nada). */
export async function getGallery(id) {
  const value = await rawGet(galleryKey(id));
  return safeParse(value, []);
}

/** Salva a galeria de fotos de um produto. Retorna true/false conforme sucesso. */
export async function saveGallery(id, photos) {
  return rawSet(galleryKey(id), JSON.stringify(photos || []));
}

/** Remove a galeria de fotos de um produto (ex: ao excluir o produto). */
export async function deleteGallery(id) {
  return rawDelete(galleryKey(id));
}

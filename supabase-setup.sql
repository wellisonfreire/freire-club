-- Freire Club — configuração do banco de dados no Supabase
--
-- Como usar:
--   1. Crie um projeto em https://supabase.com (gratuito).
--   2. No painel do projeto, vá em "SQL Editor" → "New query".
--   3. Cole todo este arquivo e clique em "Run".
--
-- Isso cria uma única tabela genérica de chave/valor, que é onde o site vai
-- guardar o catálogo de produtos, as fotos e as configurações da loja.

create table if not exists freireclub_kv (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

-- Ativa RLS (Row Level Security) — obrigatório no Supabase para acesso via
-- navegador com a chave "anon".
alter table freireclub_kv enable row level security;

-- Este site não tem um sistema de login "de verdade" (o PIN do painel é só
-- uma trava simples do lado do navegador, como já avisa o painel). Por
-- isso, liberamos leitura e escrita públicas nesta tabela pela chave anon
-- — que é o mesmo nível de segurança que o site já tinha antes (qualquer
-- pessoa com acesso ao painel podia editar o catálogo). Se no futuro for
-- adicionado um login real de administrador, troque estas políticas para
-- exigir autenticação.
drop policy if exists "Permitir leitura pública" on freireclub_kv;
create policy "Permitir leitura pública"
  on freireclub_kv for select
  using (true);

drop policy if exists "Permitir escrita pública" on freireclub_kv;
create policy "Permitir escrita pública"
  on freireclub_kv for insert
  with check (true);

drop policy if exists "Permitir atualização pública" on freireclub_kv;
create policy "Permitir atualização pública"
  on freireclub_kv for update
  using (true)
  with check (true);

drop policy if exists "Permitir exclusão pública" on freireclub_kv;
create policy "Permitir exclusão pública"
  on freireclub_kv for delete
  using (true);

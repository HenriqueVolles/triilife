-- DADOS REAIS DO APP (já aplicado no Supabase em 09/12/2026 — guardado aqui só como registro)
-- Treinos: título, duração e "feito" + permissão para editar e apagar os próprios treinos.
alter table public.training_log add column if not exists title text;
alter table public.training_log add column if not exists duration_min integer;
alter table public.training_log add column if not exists done boolean not null default false;
create policy "training_update_own" on public.training_log for update using ((select auth.uid()) = athlete_id);
create policy "training_delete_own" on public.training_log for delete using ((select auth.uid()) = athlete_id);

-- Feed: posts, curtidas e comentários (qualquer pessoa logada lê; cada um só cria/apaga o que é seu).
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  author_name text not null, author_city text,
  text text not null check (char_length(text) between 1 and 2000),
  created_at timestamptz not null default now()
);
create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  athlete_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (post_id, athlete_id)
);
create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  author_name text not null,
  text text not null check (char_length(text) between 1 and 1000),
  created_at timestamptz not null default now()
);
-- (RLS ligado nas três tabelas, com regras de leitura para logados e escrita só do dono.)

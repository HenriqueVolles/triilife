-- TABELA DE ATLETAS DO TRI LIFE
-- Cole tudo isto no Supabase: menu "SQL Editor" > "New query" > colar > "Run".

create table if not exists public.athletes (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  city text,
  bio text,
  swim int not null default 1 check (swim between 1 and 5),
  bike int not null default 1 check (bike between 1 and 5),
  run  int not null default 1 check (run  between 1 and 5),
  availability text,
  contact text,
  updated_at timestamptz not null default now()
);

-- Segurança (RLS): só quem fez login vê os atletas,
-- e cada pessoa só pode criar e mudar o PRÓPRIO perfil.
alter table public.athletes enable row level security;

drop policy if exists "atletas logados veem todos" on public.athletes;
create policy "atletas logados veem todos" on public.athletes
  for select to authenticated using (true);

drop policy if exists "cada um cria o seu" on public.athletes;
create policy "cada um cria o seu" on public.athletes
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "cada um edita o seu" on public.athletes;
create policy "cada um edita o seu" on public.athletes
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- =====================================================================
-- Tri Life — Banco de dados + permissões (Peças 4 e 5 do SaaS)
-- Como usar: Supabase > SQL Editor > New query > cole tudo > Run.
-- Pode rodar mais de uma vez: só cria o que ainda não existe e
-- recria as regras de permissão.
-- =====================================================================

-- ---------- Tabelas ----------

create table if not exists public.athletes (
  id           uuid primary key references auth.users (id) on delete cascade,
  name         text not null,
  city         text,
  bio          text,
  swim         int  check (swim between 1 and 5),
  bike         int  check (bike between 1 and 5),
  run          int  check (run  between 1 and 5),
  availability text,
  plan         text not null default 'free',      -- 'free' | 'premium' (Peça 9: assinatura)
  updated_at   timestamptz default now()
);

create table if not exists public.matches (
  id         uuid primary key default gen_random_uuid(),
  from_id    uuid not null references public.athletes (id) on delete cascade,
  from_name  text,
  to_id      uuid not null references public.athletes (id) on delete cascade,
  to_name    text,
  modality   text not null,
  status     text not null default 'pendente',  -- pendente | aceito | recusado
  created_at timestamptz default now()
);

create table if not exists public.club_applications (
  id           uuid primary key default gen_random_uuid(),
  athlete_id   uuid not null references public.athletes (id) on delete cascade,
  athlete_name text,
  club_id      text not null,
  club_name    text,
  status       text not null default 'pendente',
  created_at   timestamptz default now()
);

create table if not exists public.training_log (
  id         uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.athletes (id) on delete cascade,
  date       date not null,
  modality   text not null,
  partner    text,
  notes      text,
  created_at timestamptz default now()
);

create table if not exists public.recovery_logs (
  id         text primary key,                  -- "<athlete_id>_<data>"
  athlete_id uuid not null references public.athletes (id) on delete cascade,
  date       date not null,
  energy     int,
  soreness   int,
  rest_day   boolean default false
);

create table if not exists public.waitlist (
  id         uuid primary key default gen_random_uuid(),
  email      text not null unique,
  created_at timestamptz default now()
);

-- ---------- Permissões (Row Level Security) ----------
-- Regra geral: cada um só vê e mexe nos próprios dados.
-- Exceções: perfis de atleta são visíveis pra quem está logado
-- (senão o matching não funciona) e pedidos de treino são visíveis
-- pras duas pessoas envolvidas.

alter table public.athletes          enable row level security;
alter table public.matches           enable row level security;
alter table public.club_applications enable row level security;
alter table public.training_log      enable row level security;
alter table public.recovery_logs     enable row level security;
alter table public.waitlist          enable row level security;

-- athletes
drop policy if exists "atletas visiveis pra logados" on public.athletes;
create policy "atletas visiveis pra logados" on public.athletes
  for select to authenticated using (true);
drop policy if exists "cria o proprio perfil" on public.athletes;
create policy "cria o proprio perfil" on public.athletes
  for insert to authenticated with check (id = auth.uid() and plan = 'free');
drop policy if exists "edita o proprio perfil" on public.athletes;
create policy "edita o proprio perfil" on public.athletes
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- O plano (free/premium) só pode ser mudado pelo servidor (webhook de
-- pagamento), nunca pelo próprio usuário no navegador.
create or replace function public.protege_plano() returns trigger
language plpgsql as $$
begin
  if new.plan is distinct from old.plan and auth.role() <> 'service_role' then
    new.plan := old.plan;
  end if;
  return new;
end $$;
drop trigger if exists protege_plano on public.athletes;
create trigger protege_plano before update on public.athletes
  for each row execute function public.protege_plano();

-- matches
drop policy if exists "ve pedidos onde participa" on public.matches;
create policy "ve pedidos onde participa" on public.matches
  for select to authenticated using (auth.uid() in (from_id, to_id));
drop policy if exists "envia pedido em seu nome" on public.matches;
create policy "envia pedido em seu nome" on public.matches
  for insert to authenticated with check (from_id = auth.uid());
drop policy if exists "responde pedido recebido" on public.matches;
create policy "responde pedido recebido" on public.matches
  for update to authenticated using (auth.uid() in (from_id, to_id));

-- tabelas só do próprio atleta
drop policy if exists "so os meus" on public.club_applications;
create policy "so os meus" on public.club_applications
  for all to authenticated using (athlete_id = auth.uid()) with check (athlete_id = auth.uid());
drop policy if exists "so os meus" on public.training_log;
create policy "so os meus" on public.training_log
  for all to authenticated using (athlete_id = auth.uid()) with check (athlete_id = auth.uid());
drop policy if exists "so os meus" on public.recovery_logs;
create policy "so os meus" on public.recovery_logs
  for all to authenticated using (athlete_id = auth.uid()) with check (athlete_id = auth.uid());

-- waitlist: qualquer visitante entra na lista, ninguém lê pelo site
drop policy if exists "qualquer um entra na lista" on public.waitlist;
create policy "qualquer um entra na lista" on public.waitlist
  for insert to anon, authenticated with check (true);

-- =====================================================================
-- BACKUP DA ESTRUTURA DO BANCO DO TRI LIFE (Supabase)
-- Gerado em 09/12/2026. Recria tabelas, regras de segurança (RLS),
-- funções e gatilhos num projeto Supabase novo e vazio.
-- Como usar: supabase.com > projeto > SQL Editor > cole tudo > Run.
-- Obs.: aqui fica só a ESTRUTURA. Os dados das pessoas NÃO ficam no
-- GitHub (o repositório é público). Cada pessoa pode baixar os próprios
-- dados no app: Conta > "Baixar meus dados".
-- =====================================================================

-- ---------- TABELAS ----------
create table if not exists public.athletes (
  id uuid not null,
  name text not null,
  city text,
  bio text,
  swim integer default 3 not null,
  bike integer default 3 not null,
  run integer default 3 not null,
  availability text,
  updated_at timestamp with time zone default now(),
  contact text
);
create table if not exists public.athlete_private (
  id uuid not null,
  birth_date date,
  cpf text,
  gender text,
  created_at timestamp with time zone default now() not null
);
create table if not exists public.matches (
  id uuid default gen_random_uuid() not null,
  from_id uuid,
  from_name text,
  to_id uuid,
  to_name text,
  modality text,
  status text default 'pendente'::text,
  created_at timestamp with time zone default now()
);
create table if not exists public.training_log (
  id uuid default gen_random_uuid() not null,
  athlete_id uuid,
  date date,
  modality text,
  partner text,
  notes text,
  created_at timestamp with time zone default now(),
  title text,
  duration_min integer,
  done boolean default false not null
);
create table if not exists public.recovery_logs (
  id text not null,
  athlete_id uuid,
  date date,
  energy integer,
  soreness integer,
  rest_day boolean default false,
  created_at timestamp with time zone default now()
);
create table if not exists public.club_applications (
  id uuid default gen_random_uuid() not null,
  athlete_id uuid,
  athlete_name text,
  club_id text,
  club_name text,
  status text default 'pendente'::text,
  created_at timestamp with time zone default now()
);
create table if not exists public.posts (
  id uuid default gen_random_uuid() not null,
  author_id uuid default auth.uid() not null,
  author_name text not null,
  author_city text,
  text text not null,
  created_at timestamp with time zone default now() not null
);
create table if not exists public.post_likes (
  post_id uuid not null,
  athlete_id uuid default auth.uid() not null,
  created_at timestamp with time zone default now() not null
);
create table if not exists public.post_comments (
  id uuid default gen_random_uuid() not null,
  post_id uuid not null,
  author_id uuid default auth.uid() not null,
  author_name text not null,
  text text not null,
  created_at timestamp with time zone default now() not null
);
create table if not exists public.waitlist (
  id uuid default gen_random_uuid() not null,
  email text not null,
  created_at timestamp with time zone default now()
);

-- ---------- CHAVES E VERIFICAÇÕES ----------
alter table public.athletes add constraint athletes_pkey PRIMARY KEY (id);
alter table public.athlete_private add constraint athlete_private_pkey PRIMARY KEY (id);
alter table public.athlete_private add constraint athlete_private_cpf_key UNIQUE (cpf);
alter table public.athlete_private add constraint athlete_private_cpf_check CHECK ((cpf ~ '^[0-9]{11}$'::text));
alter table public.athlete_private add constraint athlete_private_gender_check CHECK ((gender = ANY (ARRAY['masculino'::text, 'feminino'::text, 'outro'::text, 'nao_informar'::text])));
alter table public.matches add constraint matches_pkey PRIMARY KEY (id);
alter table public.training_log add constraint training_log_pkey PRIMARY KEY (id);
alter table public.recovery_logs add constraint recovery_logs_pkey PRIMARY KEY (id);
alter table public.club_applications add constraint club_applications_pkey PRIMARY KEY (id);
alter table public.posts add constraint posts_pkey PRIMARY KEY (id);
alter table public.posts add constraint posts_text_check CHECK (((char_length(text) >= 1) AND (char_length(text) <= 2000)));
alter table public.post_likes add constraint post_likes_pkey PRIMARY KEY (post_id, athlete_id);
alter table public.post_comments add constraint post_comments_pkey PRIMARY KEY (id);
alter table public.post_comments add constraint post_comments_text_check CHECK (((char_length(text) >= 1) AND (char_length(text) <= 1000)));
alter table public.waitlist add constraint waitlist_pkey PRIMARY KEY (id);

alter table public.athletes add constraint athletes_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.athlete_private add constraint athlete_private_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.matches add constraint matches_from_id_fkey FOREIGN KEY (from_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.matches add constraint matches_to_id_fkey FOREIGN KEY (to_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.training_log add constraint training_log_athlete_id_fkey FOREIGN KEY (athlete_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.recovery_logs add constraint recovery_logs_athlete_id_fkey FOREIGN KEY (athlete_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.club_applications add constraint club_applications_athlete_id_fkey FOREIGN KEY (athlete_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.posts add constraint posts_author_id_fkey FOREIGN KEY (author_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.post_likes add constraint post_likes_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.posts(id) ON DELETE CASCADE;
alter table public.post_likes add constraint post_likes_athlete_id_fkey FOREIGN KEY (athlete_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.post_comments add constraint post_comments_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.posts(id) ON DELETE CASCADE;
alter table public.post_comments add constraint post_comments_author_id_fkey FOREIGN KEY (author_id) REFERENCES auth.users(id) ON DELETE CASCADE;

create index if not exists posts_created_idx on public.posts using btree (created_at desc);
create index if not exists post_comments_post_idx on public.post_comments using btree (post_id);

-- ---------- SEGURANÇA (RLS): cada pessoa só mexe no que é seu ----------
alter table public.athletes enable row level security;
alter table public.athlete_private enable row level security;
alter table public.matches enable row level security;
alter table public.training_log enable row level security;
alter table public.recovery_logs enable row level security;
alter table public.club_applications enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_comments enable row level security;
alter table public.waitlist enable row level security;

create policy "athletes_select_all" on public.athletes for SELECT to authenticated using (true);
create policy "athletes_insert_own" on public.athletes for INSERT to authenticated with check ((auth.uid() = id));
create policy "athletes_update_own" on public.athletes for UPDATE to authenticated using ((auth.uid() = id));
create policy "dono ve seus dados" on public.athlete_private for SELECT to authenticated using ((( SELECT auth.uid() AS uid) = id));
create policy "dono cria seus dados" on public.athlete_private for INSERT to authenticated with check ((( SELECT auth.uid() AS uid) = id));
create policy "dono edita seus dados" on public.athlete_private for UPDATE to authenticated using ((( SELECT auth.uid() AS uid) = id)) with check ((( SELECT auth.uid() AS uid) = id));
create policy "matches_select_own" on public.matches for SELECT to authenticated using (((auth.uid() = from_id) OR (auth.uid() = to_id)));
create policy "matches_insert_own" on public.matches for INSERT to authenticated with check ((auth.uid() = from_id));
create policy "matches_update_participant" on public.matches for UPDATE to authenticated using (((auth.uid() = from_id) OR (auth.uid() = to_id)));
create policy "training_select_own" on public.training_log for SELECT to authenticated using ((auth.uid() = athlete_id));
create policy "training_insert_own" on public.training_log for INSERT to authenticated with check ((auth.uid() = athlete_id));
create policy "training_update_own" on public.training_log for UPDATE to public using ((( SELECT auth.uid() AS uid) = athlete_id));
create policy "training_delete_own" on public.training_log for DELETE to public using ((( SELECT auth.uid() AS uid) = athlete_id));
create policy "recovery_select_own" on public.recovery_logs for SELECT to authenticated using ((auth.uid() = athlete_id));
create policy "recovery_insert_own" on public.recovery_logs for INSERT to authenticated with check ((auth.uid() = athlete_id));
create policy "recovery_update_own" on public.recovery_logs for UPDATE to authenticated using ((auth.uid() = athlete_id));
create policy "clubapps_select_own" on public.club_applications for SELECT to authenticated using ((auth.uid() = athlete_id));
create policy "clubapps_insert_own" on public.club_applications for INSERT to authenticated with check ((auth.uid() = athlete_id));
create policy "posts_select_auth" on public.posts for SELECT to authenticated using (true);
create policy "posts_insert_own" on public.posts for INSERT to authenticated with check ((( SELECT auth.uid() AS uid) = author_id));
create policy "posts_delete_own" on public.posts for DELETE to authenticated using ((( SELECT auth.uid() AS uid) = author_id));
create policy "likes_select_auth" on public.post_likes for SELECT to authenticated using (true);
create policy "likes_insert_own" on public.post_likes for INSERT to authenticated with check ((( SELECT auth.uid() AS uid) = athlete_id));
create policy "likes_delete_own" on public.post_likes for DELETE to authenticated using ((( SELECT auth.uid() AS uid) = athlete_id));
create policy "comments_select_auth" on public.post_comments for SELECT to authenticated using (true);
create policy "comments_insert_own" on public.post_comments for INSERT to authenticated with check ((( SELECT auth.uid() AS uid) = author_id));
create policy "comments_delete_own" on public.post_comments for DELETE to authenticated using ((( SELECT auth.uid() AS uid) = author_id));
create policy "waitlist_insert_anon" on public.waitlist for INSERT to anon, authenticated with check (true);

-- ---------- FUNÇÕES E GATILHOS ----------
-- Copia nascimento, CPF e gênero do cadastro para a tabela protegida.
CREATE OR REPLACE FUNCTION public.copiar_dados_cadastro()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
begin
  if new.raw_user_meta_data ? 'cpf' then
    insert into public.athlete_private (id, birth_date, cpf, gender)
    values (
      new.id,
      nullif(new.raw_user_meta_data->>'nascimento','')::date,
      nullif(new.raw_user_meta_data->>'cpf',''),
      nullif(new.raw_user_meta_data->>'genero','')
    );
  end if;
  return new;
end;
$function$;
CREATE TRIGGER ao_criar_usuario_copiar_dados AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.copiar_dados_cadastro();

-- Botão "Excluir conta" do app.
CREATE OR REPLACE FUNCTION public.excluir_minha_conta()
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'not authenticated'; end if;
  delete from public.matches where from_id = eu or to_id = eu;
  delete from public.club_applications where athlete_id = eu;
  delete from public.training_log where athlete_id = eu;
  delete from public.recovery_logs where athlete_id = eu;
  delete from public.athletes where id = eu;
  delete from auth.users where id = eu;
end;
$function$;
revoke execute on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;

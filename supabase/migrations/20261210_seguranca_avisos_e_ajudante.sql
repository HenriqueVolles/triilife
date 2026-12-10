-- Aplicada em 10/12/2026 pelo Claude (Supabase MCP). Não apaga nada.
-- 1) painel.aviso: liga RLS (só o dono do banco usa esta tabela; nenhum app lê).
alter table painel.aviso enable row level security;
-- 2) Função do gatilho de cadastro não deve ser chamada pela API.
revoke execute on function public.copiar_dados_cadastro() from public, anon, authenticated;
-- 3) excluir_minha_conta: só quem está logado.
revoke execute on function public.excluir_minha_conta() from public, anon;
-- 4) Níveis sempre de 1 a 5.
alter table public.athletes add constraint athletes_niveis_1a5 check (swim between 1 and 5 and bike between 1 and 5 and run between 1 and 5);
-- 5) Ajudante: modalidades em que a pessoa topa ajudar iniciantes.
alter table public.athletes add column if not exists ajuda_em text[] not null default '{}';
alter table public.athletes add constraint athletes_ajuda_em_valida check (ajuda_em <@ array['natacao','pedal','corrida']::text[]);

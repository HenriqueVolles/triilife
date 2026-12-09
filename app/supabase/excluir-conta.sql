-- PERMITE QUE CADA ATLETA EXCLUA A PRÓPRIA CONTA (botão "Excluir conta" do app)
-- Cole tudo no Supabase: menu "SQL Editor" > "New query" > colar > "Run".
create or replace function public.excluir_minha_conta()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  eu uuid := auth.uid();
begin
  if eu is null then
    raise exception 'not authenticated';
  end if;
  delete from public.matches where from_id = eu or to_id = eu;
  delete from public.club_applications where athlete_id = eu;
  delete from public.training_log where athlete_id = eu;
  delete from public.recovery_logs where athlete_id = eu;
  delete from public.athletes where id = eu;
  delete from auth.users where id = eu;
end;
$$;
revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;

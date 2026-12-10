-- Aplicada em 10/12/2026 pelo Claude (Supabase MCP). Num pedido de treino, ninguém pode trocar
-- quem enviou/recebeu depois de criado (antes, um participante podia trocar o outro).
create or replace function public.matches_trava_ids() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.from_id is distinct from old.from_id or new.to_id is distinct from old.to_id then
    raise exception 'Não é permitido trocar os participantes do pedido';
  end if;
  return new;
end;
$$;
revoke execute on function public.matches_trava_ids() from public, anon, authenticated;
create trigger matches_trava_ids before update on public.matches for each row execute function public.matches_trava_ids();

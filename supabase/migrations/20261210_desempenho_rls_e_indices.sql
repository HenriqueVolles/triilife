-- Aplicada em 10/12/2026 pelo Claude (Supabase MCP). Mesmas regras de antes, só mais rápidas
-- ((select auth.uid()) é calculado uma vez por consulta) + índices nas chaves estrangeiras.
alter policy "athletes_insert_own" on public.athletes with check ((select auth.uid()) = id);
alter policy "athletes_update_own" on public.athletes using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
alter policy "matches_select_own" on public.matches using ((select auth.uid()) = from_id or (select auth.uid()) = to_id);
alter policy "matches_insert_own" on public.matches with check ((select auth.uid()) = from_id);
alter policy "matches_update_participant" on public.matches using ((select auth.uid()) = from_id or (select auth.uid()) = to_id);
alter policy "clubapps_select_own" on public.club_applications using ((select auth.uid()) = athlete_id);
alter policy "clubapps_insert_own" on public.club_applications with check ((select auth.uid()) = athlete_id);
alter policy "training_select_own" on public.training_log using ((select auth.uid()) = athlete_id);
alter policy "training_insert_own" on public.training_log with check ((select auth.uid()) = athlete_id);
alter policy "recovery_select_own" on public.recovery_logs using ((select auth.uid()) = athlete_id);
alter policy "recovery_insert_own" on public.recovery_logs with check ((select auth.uid()) = athlete_id);
alter policy "recovery_update_own" on public.recovery_logs using ((select auth.uid()) = athlete_id);
create index if not exists club_applications_athlete_idx on public.club_applications (athlete_id);
create index if not exists matches_from_idx on public.matches (from_id);
create index if not exists matches_to_idx on public.matches (to_id);
create index if not exists post_comments_author_idx on public.post_comments (author_id);
create index if not exists post_likes_athlete_idx on public.post_likes (athlete_id);
create index if not exists posts_author_idx on public.posts (author_id);
create index if not exists recovery_logs_athlete_idx on public.recovery_logs (athlete_id);
create index if not exists training_log_athlete_idx on public.training_log (athlete_id);

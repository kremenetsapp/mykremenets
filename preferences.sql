create table public.kremenets_preferences (
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 display_name text not null default '' check (char_length(display_name)<=40),
 favorites text[] not null default '{}' check (cardinality(favorites)<=128 and coalesce(array_ndims(favorites),1)=1 and octet_length(favorites::text)<=16384),
 updated_at timestamptz not null default now()
);
alter table public.kremenets_preferences enable row level security;
revoke all on public.kremenets_preferences from public,anon,authenticated;
grant select,insert,update,delete on public.kremenets_preferences to authenticated;
create policy own_preferences on public.kremenets_preferences for all to authenticated
 using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

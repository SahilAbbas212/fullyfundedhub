-- Future installation only, after separate owner approval.
begin;
create table public.ad_settings(singleton boolean primary key default true check(singleton), enabled boolean not null default false);
insert into public.ad_settings default values;
alter table public.ad_settings enable row level security;
revoke all on public.ad_settings from public,anon,authenticated;
grant select on public.ad_settings to anon,authenticated;
grant update(enabled) on public.ad_settings to authenticated;
create policy read_switch on public.ad_settings for select to anon,authenticated using(true);
create policy admin_switch on public.ad_settings for update to authenticated
 using ((select public.is_admin())) with check ((select public.is_admin()));
commit;

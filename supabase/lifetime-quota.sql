-- BOSP PDF Mapper — Lifetime quota Free/Pro
-- Migration lokal; review sebelum deploy.
-- Tidak menghapus/mereset users lama. Semua akun existing default FREE dengan counter 0.

alter table public.users
  add column if not exists subscription_plan text not null default 'FREE';

alter table public.users
  add column if not exists free_upload_used integer not null default 0;

alter table public.users
  add column if not exists free_download_used integer not null default 0;

alter table public.users
  drop constraint if exists users_subscription_plan_check;

alter table public.users
  add constraint users_subscription_plan_check
  check (upper(subscription_plan) in ('FREE', 'PRO'));

alter table public.users
  drop constraint if exists users_free_upload_used_check;

alter table public.users
  add constraint users_free_upload_used_check
  check (free_upload_used >= 0 and free_upload_used <= 1);

alter table public.users
  drop constraint if exists users_free_download_used_check;

alter table public.users
  add constraint users_free_download_used_check
  check (free_download_used >= 0 and free_download_used <= 1);

create or replace function public.consume_lifetime_quota(
  p_user_id uuid,
  p_action text
)
returns table (
  allowed boolean,
  subscription_plan text,
  free_upload_used integer,
  free_download_used integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_plan text;
  v_upload integer;
  v_download integer;
  v_action text := upper(trim(coalesce(p_action, '')));
begin
  if p_user_id is null then raise exception 'QUOTA_USER_REQUIRED'; end if;
  if v_action not in ('UPLOAD', 'DOWNLOAD') then raise exception 'QUOTA_ACTION_INVALID'; end if;

  select upper(coalesce(u.subscription_plan, 'FREE')), u.free_upload_used, u.free_download_used
    into v_plan, v_upload, v_download
  from public.users u
  where u.id = p_user_id
  for update;

  if not found then raise exception 'QUOTA_USER_NOT_FOUND'; end if;

  if v_plan = 'PRO' then
    return query select true, v_plan, v_upload, v_download;
    return;
  end if;

  if v_action = 'UPLOAD' and v_upload < 1 then
    update public.users u set free_upload_used = u.free_upload_used + 1, updated_at = now()
      where u.id = p_user_id
      returning true, upper(u.subscription_plan), u.free_upload_used, u.free_download_used;
    return;
  end if;

  if v_action = 'DOWNLOAD' and v_download < 1 then
    update public.users u set free_download_used = u.free_download_used + 1, updated_at = now()
      where u.id = p_user_id
      returning true, upper(u.subscription_plan), u.free_upload_used, u.free_download_used;
    return;
  end if;

  return query select false, v_plan, v_upload, v_download;
end;
$$;

grant execute on function public.consume_lifetime_quota(uuid, text) to service_role;

-- Read-only verification after deployment:
-- select username, role, subscription_plan, free_upload_used, free_download_used from public.users order by role, username;

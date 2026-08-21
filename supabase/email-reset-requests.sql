-- BOSP PDF Mapper — pengajuan reset email sekolah
-- Submit hanya membuat request PENDING. Tidak mengubah akun lama.

create table if not exists email_reset_requests (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on update cascade on delete restrict,
  npsn text not null,
  kecamatan_id uuid not null references kecamatan(id) on update cascade on delete restrict,
  kabupaten_id uuid not null references kabupaten(id) on update cascade on delete restrict,
  target_user_id uuid references users(id) on update cascade on delete restrict,
  legacy_sheet_row integer,
  new_email text not null,
  nama_kepala text not null default '',
  nip_kepala text not null default '',
  nama_bendahara text not null default '',
  nip_bendahara text not null default '',
  status text not null default 'PENDING' check (status in ('PENDING', 'APPROVED', 'REJECTED')),
  reviewed_by uuid references users(id) on update cascade on delete set null,
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint email_reset_target_check check (target_user_id is not null or legacy_sheet_row is not null),
  constraint email_reset_scope_check check (target_user_id is not null or legacy_sheet_row is not null)
);

create index if not exists idx_email_reset_scope_status
  on email_reset_requests(kecamatan_id, kabupaten_id, status, created_at desc);
create index if not exists idx_email_reset_school_status
  on email_reset_requests(school_id, status, created_at desc);

create unique index if not exists email_reset_one_pending_school
  on email_reset_requests(school_id) where status = 'PENDING';
create unique index if not exists email_reset_email_case_insensitive
  on email_reset_requests(lower(new_email)) where status = 'PENDING';

drop trigger if exists email_reset_requests_set_updated_at on email_reset_requests;
create trigger email_reset_requests_set_updated_at
before update on email_reset_requests
for each row execute function set_updated_at();

-- RPC approval untuk akun Supabase. Validasi scope admin dilakukan di server
-- dan reviewer_id tetap dicatat di audit log.
create or replace function approve_email_reset_request(p_request_id uuid, p_reviewer_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r email_reset_requests;
  target users;
  result jsonb;
begin
  select * into r from email_reset_requests where id = p_request_id for update;
  if not found then raise exception 'RESET_REQUEST_NOT_FOUND'; end if;
  if r.status <> 'PENDING' then raise exception 'RESET_REQUEST_NOT_PENDING'; end if;
  if r.target_user_id is null then raise exception 'LEGACY_ACCOUNT_REQUIRES_SERVER_APPROVAL'; end if;

  select * into target from users where id = r.target_user_id for update;
  if not found then raise exception 'TARGET_USER_NOT_FOUND'; end if;
  if exists (select 1 from users where lower(username) = lower(r.new_email) and id <> target.id) then
    raise exception 'EMAIL_ALREADY_USED';
  end if;

  update users
  set username = r.new_email, updated_at = now()
  where id = target.id;

  update email_reset_requests
  set status = 'APPROVED', reviewed_by = p_reviewer_id, reviewed_at = now(), updated_at = now()
  where id = r.id;

  insert into audit_log(actor_user_id, action, entity_type, entity_id, school_id, metadata)
  values (p_reviewer_id, 'APPROVE_EMAIL_RESET', 'email_reset_request', r.id, r.school_id,
          jsonb_build_object('new_email', r.new_email, 'target_user_id', target.id));

  select jsonb_build_object('id', r.id, 'status', 'APPROVED', 'school_id', r.school_id) into result;
  return result;
end;
$$;

create or replace function reject_email_reset_request(p_request_id uuid, p_reviewer_id uuid, p_note text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare result jsonb;
begin
  update email_reset_requests
  set status = 'REJECTED', reviewed_by = p_reviewer_id, reviewed_at = now(), review_note = p_note, updated_at = now()
  where id = p_request_id and status = 'PENDING';
  if not found then raise exception 'RESET_REQUEST_NOT_PENDING'; end if;
  insert into audit_log(actor_user_id, action, entity_type, entity_id, metadata)
  values (p_reviewer_id, 'REJECT_EMAIL_RESET', 'email_reset_request', p_request_id,
          jsonb_build_object('note', coalesce(p_note, '')));
  select jsonb_build_object('id', p_request_id, 'status', 'REJECTED') into result;
  return result;
end;
$$;

-- API backend memakai service_role; user tidak pernah mendapat akses langsung.
grant select, insert, update on table public.email_reset_requests to service_role;
grant update on table public.users to service_role;
grant insert on table public.audit_log to service_role;
grant execute on function approve_email_reset_request(uuid, uuid) to service_role;
grant execute on function reject_email_reset_request(uuid, uuid, text) to service_role;

-- 2026-12-08 — Cabut hak EXECUTE fungsi istimewa dari anon/authenticated.
--
-- Latar: hak ini SUDAH dicabut langsung di project (diverifikasi 2026-12-08 lewat
-- has_function_privilege: anon = false, authenticated = false, service_role = true),
-- tetapi pencabutannya tidak pernah ditulis di berkas migrasi mana pun. Kalau project
-- dibangun ulang dari repo, lubangnya terbuka lagi: kunci anon ikut terkirim di
-- aplikasi desktop (config/supabase-publik.json), jadi pemegang kunci itu bisa
-- memanggil activate_pro dan menjadikan akun mana pun PRO tanpa membayar.
--
-- Sifat berkas ini: idempoten. Aman dijalankan berulang, dan tidak mengubah keadaan
-- project saat ini (hasilnya sama dengan yang sudah berlaku).
--
-- Catatan: `revoke ... from public` perlu ditulis eksplisit karena EXECUTE diberikan
-- ke PUBLIC secara bawaan saat fungsi dibuat — `grant ... to service_role` saja TIDAK
-- mencabut hak bawaan itu.

begin;

revoke all on function public.activate_pro(uuid, integer)
  from public, anon, authenticated;
revoke all on function public.consume_lifetime_quota(uuid, text)
  from public, anon, authenticated;
revoke all on function public.approve_email_reset_request(uuid, uuid)
  from public, anon, authenticated;
revoke all on function public.reject_email_reset_request(uuid, uuid, text)
  from public, anon, authenticated;

grant execute on function public.activate_pro(uuid, integer) to service_role;
grant execute on function public.consume_lifetime_quota(uuid, text) to service_role;
grant execute on function public.approve_email_reset_request(uuid, uuid) to service_role;
grant execute on function public.reject_email_reset_request(uuid, uuid, text) to service_role;

-- rls_auto_enable() sengaja TIDAK dicabut: itu helper trigger bawaan Supabase untuk
-- mengaktifkan RLS, bukan pembaca data. Pemanggil anon tidak bisa memakainya untuk
-- membaca tabel, paling jauh memicu pengaktifan RLS.

commit;

-- Cara memastikan (jalankan setelah migrasi, harus 4 baris: anon=false, auth=false, svc=true):
--
-- select 'activate_pro' as fn,
--        has_function_privilege('anon','public.activate_pro(uuid,integer)','EXECUTE') as anon,
--        has_function_privilege('authenticated','public.activate_pro(uuid,integer)','EXECUTE') as auth,
--        has_function_privilege('service_role','public.activate_pro(uuid,integer)','EXECUTE') as svc
-- union all select 'consume_lifetime_quota',
--        has_function_privilege('anon','public.consume_lifetime_quota(uuid,text)','EXECUTE'),
--        has_function_privilege('authenticated','public.consume_lifetime_quota(uuid,text)','EXECUTE'),
--        has_function_privilege('service_role','public.consume_lifetime_quota(uuid,text)','EXECUTE')
-- union all select 'approve_email_reset_request',
--        has_function_privilege('anon','public.approve_email_reset_request(uuid,uuid)','EXECUTE'),
--        has_function_privilege('authenticated','public.approve_email_reset_request(uuid,uuid)','EXECUTE'),
--        has_function_privilege('service_role','public.approve_email_reset_request(uuid,uuid)','EXECUTE')
-- union all select 'reject_email_reset_request',
--        has_function_privilege('anon','public.reject_email_reset_request(uuid,uuid,text)','EXECUTE'),
--        has_function_privilege('authenticated','public.reject_email_reset_request(uuid,uuid,text)','EXECUTE'),
--        has_function_privilege('service_role','public.reject_email_reset_request(uuid,uuid,text)','EXECUTE');

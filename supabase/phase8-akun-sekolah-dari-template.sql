-- BOSP PDF Mapper — MIGRASI AKUN SEKOLAH dari template ke Supabase
-- Dibuat otomatis oleh scripts/migrasi-akun-sekolah.js — JANGAN disunting tangan.
-- Berkas sumber : current.xlsx
-- sha256 sumber : 2d4aac96c4fa63d3bb113f0ff94e63d13d1047cbb872d35f202094f9932edf79
-- Jumlah akun   : 35
--
-- AMAN DIULANG dan TIDAK MUNGKIN ERROR karena bentrok pagar, sebab tiap baris disaring
-- lebih dulu terhadap tiga pagar di skema:
--   1. users.username unik                  → dilewati bila username sudah dipakai
--   2. users_one_school_account             → dilewati bila sekolahnya sudah punya akun SEKOLAH
--   3. users_scope_check (role SEKOLAH)     → school_id diisi, kecamatan_id & kabupaten_id NULL
-- Sekolah tidak dibuat di sini: 1000 baris schools sudah di-seed, jadi hanya DICARI lewat npsn.

with data(npsn, username, password_hash) as (
  values
    ('20232585', 'sdn_balewinaya@gmail.com', 'scrypt$_X1WWv_SUNalzs6QAB8lDA$JdH7Up6a_fHleO5G2GGHxBtLaxgpGMHK450A5fpXnTXYJzfblzgZHdiH0cA5IAJYTFAtxyM5PTKa5aqP70Whvg'),
    ('20232597', 'sdn_blendung@gmail.com', 'scrypt$Cio2B8hy5HOT5Y0jxKJ5hw$EdhE69ewQoq5MFpABnjxE1z9HTYWF0eIU0w7QI5rHw-sAfhHLDS3_l_aZJAEai2pHNIOfyN8G80zMQFUGWzFDQ'),
    ('20232668', 'sdn_cidangdeur@gmail.com', 'scrypt$HvJR2FeXUtzu4QwsjBSscg$EJD0v1uSMtamcjQnM_Xgc29seR_BBhpJyskPJjmgtxp1pIEiTiSo7ypEV9UostRk_MAtNbsz5tVoGxDO9Ewuyw'),
    ('20232762', 'sdn_ekabakti@gmail.com', 'scrypt$KizKVXjipBQPdCNfqPfbyA$sUhrf2BxXmM79daWM7ZBQ1fzJNRHbYGSv-DQelHKCjiUU376DAFwQeBxlWvwV7sl20MjnooSkp8Va-jvkkEReg'),
    ('20232792', 'sdn_gunakarya@gmail.com', 'scrypt$w1Rj9SpWnMDAhSITEZRQNg$a-54GJKAv19UnP3huhgD9UbfGPu9_t52vPqDm6C--kd5LpxQk3bMfPK0NoP8yP08TUlZwChWLpDp5qzXi5PmpA'),
    ('20232802', 'sdn_hastabudaya@gmail.com', 'scrypt$MKhqH6Y54vxQxszFEOVHnA$7DnDBsyzC66noI7o_Kc3tq-rDynmGeB-SwssMuZh8kmEr-cm1qTluQ6n6hf6AFm5CoKgyLj50Y_g95NR1b4T7w'),
    ('20232848', 'sdn_kalimekar@gmail.com', 'scrypt$jOoCArI8J5bycWFB4yi3pQ$VyQm8gJp4pp6rjyxrfedPqcy7Yk53ukdZQw-ve3mQH8OBSYAExGZCE4Q3jgPAATuq_BkdJT198lyXKFtH6B2DQ'),
    ('20232918', 'sdn_kencanabudaya@gmail.com', 'scrypt$PQHRhpepDkry2qUH0k0X9g$IVlO6bX3e8W6xTcoJny2u8JpG6FWuEZUpK8Rq7zN1FG3IMRgGDtWZ1HqtbbuDxNMKDXhnC-PyE-CEcRcRcdjZg'),
    ('20232919', 'sdn_kertabudaya@gmail.com', 'scrypt$OCVROh7_63kdaG9diQjlfw$GnS0GZofb25kOHm9Tiuff89L5HBocxzjZNKAZ8s9KDPDp8rZHO3fOI4z4RsnAOW8woFiVOEbYKbEMCxyl18-Qg'),
    ('20232932', 'sdn_koranji@gmail.com', 'scrypt$hGpu5kATAERjSOYK87mogg$msfGdgQ8eqNSGbEX0HwIi3McduhBtSyW5em6Hqcne6U9G9708Jtw3_6u60cfLyppGvkfc5T-wchAc6RCGLQKKw'),
    ('20232944', 'sdn_layapan@gmail.com', 'scrypt$fqbiXeSQrK061lDWFwL4Ww$E_0QxJ-cQjZnEfxutudy7pyB--GA31eoecpjgIUVXXgIwvSCVtM3BmJdA91rdIgPVeBey4MJ05pJ1Gmey7VYmA'),
    ('20233023', 'sdn_mitrabakti@gmail.com', 'scrypt$x1JUgYOo7hl-8nsZCEfjEA$Dk_JKHLXp7s4k9c400FW8yoARP2ETu_IlB_duh8QNfhXW_fxYyODiVsMwILom5l2akF0DSQTBl7-jgUM7wTklg'),
    ('20233051', 'sdn_netrabudaya@gmail.com', 'scrypt$3_5zwRXZYh-xs1A9kAkj3w$yo53IMqc3LXPPt_hW5_ceNlKg7Wr-HLzQDZNgiymit3J1GX_On030fR2744fX_5-OhAZ48dOlhXcfLl6Pj-L3Q'),
    ('20233069', 'sdn_pagon@gmail.com', 'scrypt$abiR1c8FGrmsOiv2fSwHMw$bWhd_6loEejYJjwfnAz5FUJdoRdLr0vucbF1OkAY5TirZY5sGJaoonnJxuqzXu8zPSaMmwIOoJZF9OsJjP5yBg'),
    ('20233087', 'sdn_pancabakti@gmail.com', 'scrypt$9Cd0N_i19KYJ9HbW47tr8w$eDgd-g0Y3xBqR9rc0CZctqIGZkyNqsPBvFFfDMrngEY18iM2QLU_T2Fu0VHHnJ7lwI_pyGrRSl3onyW_Ir7smQ'),
    ('20233101', 'sdn_pantiwinaya@gmail.com', 'scrypt$0exdw286e6ACdu9-5QGK4Q$nIcmrZJOS4R4mpptlGBm-DAk1QdYO9QobQWc8s8JAbP5Hp_H3vkwoejK-nSjaHtW-r8GuuExki7KjV7tBnjAgg'),
    ('20233103', 'sdn_panyingkiran@gmail.com', 'scrypt$U0a6p9YzLfaJIOzqKTBDFg$GQpxSqMY5ZlGGEM6IODugEOdp3STpxrNdsASiQaZAlJsUa3OIJJIrjmU-sPaqP8oJYk4o7P5TUbtS0_HkaCohw'),
    ('20233106', 'sdn_parapatan@gmail.com', 'scrypt$Yv4pUb_sShQvo5XPHkwM1Q$_W_QxhynQUAdUSR2CoWIzpi5X5RfqoqEwCXx8rkWT9HgYr3fnDEip6a4n-O9_4rmv0mcKerkmYcvP86BBGLf5w'),
    ('20233114', 'sdn_pasirbungur_I@gmail.com', 'scrypt$jgjApdv-JQe9zeN6VdlYrA$Tr1mlVDXCSqFG1D6rpVW-mqDAIrDueNpU-8JHUHbV2sRqjb4eqY7uL9rO3m8cqx3NSkrkf46hm4Mqgv5NiRFMw'),
    ('20233115', 'sdn_pasirbungur_II@gmail.com', 'scrypt$7YCCQUu6gEVwqTdMCZPa2Q$5JGblkceRAa9A0dC-ijXXUQ1Klepzpu2LFgkNPi2p-PrFZ7VLr9a_7nJCfqgq7EI4NQNrG4IYkGVrq3jeVjAEw'),
    ('20233151', 'sdn_purwadadi_I@gmail.com', 'scrypt$F33rECwU25nU31pHr68sdA$_OYmRjoyumJ2kGglzW1wSrYsR1Tly2mZ4b1CJSANhRUHx2up2Z1WDkIQWgpsuF5ogOEKR0mjCN_f1PpPO_OWrg'),
    ('20233152', 'sdn_purwadadi_II@gmail.com', 'scrypt$1p-owM-YyFkENbs-fIhqGA$_klc83eGu2ZAdGTCaY0ruy-ziA5NeJk3J1UYtzNFirQjqoB4LkTL9fyc9gKrFkbCKUGVI0tyLUbeBMtJlhXUig'),
    ('20233153', 'sdn_purwajaya@gmail.com', 'scrypt$iuyJyBD1ZqxvWYfu4iqdmQ$JncA0N7VgHieVAMm3SIPPsn3jEMag9TqTflhxAX_9U_aSsvDhekvg4VGoZBDgd475NYj4kENwwwhSY5glLyVLw'),
    ('20233157', 'sdn_purwamekar@gmail.com', 'scrypt$SGaSTR-cv29cj3mos_6qAw$cQ-zo7YZxt1V5yQp7z4pD6f11VL8aT1e1h0n2EgYbq-Kr_5ZJCPny6mpfRBDzQ8HkOEcaFdqXTg9kHIjvqJlaw'),
    ('20233160', 'sdn_purwasari@gmail.com', 'scrypt$bzf8ro4CvaZsW8lP9jh7Zg$RersDN83Wi9PDAiptLMHtChNosxLvOmmNhyOu6QoqH-D771AYikA9pqYW-80OkCkSv5vOf7awIfCBvEp9Gv-NQ'),
    ('20233161', 'sdn_purwawinaya@gmail.com', 'scrypt$blxfV5jkx4FJfEXdCp8b9g$UCDTtYeexFD-j-Fp59tkQyZQHhzxakexoMk48eFHgXjmmbBgpGXOXFaKalWcRcWuUEO0-c8gg-9ffsgocc9g1g'),
    ('20233191', 'sdn_ratnabudaya@gmail.com', 'scrypt$aZpy2-5a8fmROBDm4Ztivg$gM_ctU1GL_4CTpjLmYmotd8f9jGyKZFDT1LdwMWSIhjTDTBY1q-7xwv2QUY0rqGcbeu197NRcad0tlXlo9nDRQ'),
    ('20233216', 'sdn_sanggarwinaya@gmail.com', 'scrypt$TDSe_MQdNeVY5VeabfN4Ow$914rdb8f8z_9C6J3D8AFb0br6QCR7tGb2ZvQ9cuTqbdTAL2Tm9cWUgeCEg2TsnHPil3TRQkYSVGxK9bqh9ICIw'),
    ('20233224', 'sdn_sarakansari@gmail.com', 'scrypt$8Q0oqTynEr-gVhDKpV2IKw$wYKWlbcxeNBw30qDACqqmTbPK2qyoUSQ7iPuTQnWBzCY1FL2NRf9yqWV3QavPTnRzmjfcP2ASoZJPkfyXMuQMw'),
    ('20233250', 'aryatrilaksana6@gmail.com', 'scrypt$kQDPzuOy3kTCAJyXSGrqgA$M-nwj8TCbMh4o_8Wh8gV-RVPDFRbh8EQQlIf_QrWLpOZ7e-_VmsBRNma6Q9KxXIHt5OiCP6rgyKAd0ZBDgHIcQ'),
    ('20233500', 'sdn_tarunakarya@gmail.com', 'scrypt$N63D7kDjzYNF1zXpQWcZeA$tbti7mo-4ih3BBwY4Th03v8-Yz0IIf-m7e_igRlyASlfZs6lYWNzLKj0q65pd7uhlYgDxhIBREZK8eRske315Q'),
    ('20233536', 'sdn_wanabudaya@gmail.com', 'scrypt$Vg7paO64_CigQkc02aZqzA$nBmSI_hZbBqSKX39wcIAnt9_jvHIx9kTS-I0ejF8-OvkZ_KxXidxBNrxLCJuCZq5SESCHj_qhX2uaTY0YSBayA'),
    ('20233540', 'sdn_wanakerta@gmail.com', 'scrypt$xChlPJVKFzHy_tPVv2cPzQ$asljqflxa_LCv5IpY4HpWFXPQDQOLY-XIgNQ-11J3FksLPfinPgn7atTbbOmtJtkVjq674fud-SvjbJJQIZEzQ'),
    ('20233541', 'sdn_wanaraja@gmail.com', 'scrypt$kTP_euTR7nb8rfUJJ6ZKGw$ZNSS3qt6c4X7dHJgsA9S2VaotTyXxNtRmhEd0RYqQNvttdbbAHzI1urf3WFmHsvjQdVmk2Jp8o8WzxaLw0JLfA'),
    ('20233548', 'sdn_wargawinaya@gmail.com', 'scrypt$MdGqcvoffTqp6KQWnO0uUw$AyNDJSnUhCuf1EPJ7q5NW5ddBd6VtD_FEzX4XrbLa6M2rVO8wOOr5LZ4HKLBlA643P-E3XwidCVDO4KTwOgcQg')
), lengkap as (
  select d.npsn, d.username, d.password_hash, s.id as school_id
    from data d
    join public.schools s on s.npsn = d.npsn
)
insert into public.users (username, password_hash, role, school_id, kecamatan_id, kabupaten_id, active, must_change_password)
select l.username, l.password_hash, 'SEKOLAH', l.school_id, null, null, true, false
  from lengkap l
 where not exists (select 1 from public.users u where u.username = l.username)
   and not exists (select 1 from public.users u where u.school_id = l.school_id and u.role = 'SEKOLAH');

-- ─────────────────────────────────────────────────────────────────────────────
-- PEMERIKSAAN SETELAH DIJALANKAN (hanya membaca, jalankan terpisah)
-- ─────────────────────────────────────────────────────────────────────────────
-- 1. Berapa akun SEKOLAH yang sekarang ada:
--   select count(*) as jumlah_akun_sekolah from public.users where role = 'SEKOLAH';
--
-- 2. Akun yang DILEWATI karena sekolahnya tidak ditemukan (npsn tidak ada di schools):
--   with data(npsn) as (values ('20232585'), ('20232597'), ('20232668'), ('20232762'), ('20232792'), ('20232802'), ('20232848'), ('20232918'), ('20232919'), ('20232932'), ('20232944'), ('20233023'), ('20233051'), ('20233069'), ('20233087'), ('20233101'), ('20233103'), ('20233106'), ('20233114'), ('20233115'), ('20233151'), ('20233152'), ('20233153'), ('20233157'), ('20233160'), ('20233161'), ('20233191'), ('20233216'), ('20233224'), ('20233250'), ('20233500'), ('20233536'), ('20233540'), ('20233541'), ('20233548'))
--   select d.npsn from data d
--    where not exists (select 1 from public.schools s where s.npsn = d.npsn);
--
-- 3. Akun yang DILEWATI karena username sudah dipakai akun lain:
--   with data(username) as (values ('sdn_balewinaya@gmail.com'), ('sdn_blendung@gmail.com'), ('sdn_cidangdeur@gmail.com'), ('sdn_ekabakti@gmail.com'), ('sdn_gunakarya@gmail.com'), ('sdn_hastabudaya@gmail.com'), ('sdn_kalimekar@gmail.com'), ('sdn_kencanabudaya@gmail.com'), ('sdn_kertabudaya@gmail.com'), ('sdn_koranji@gmail.com'), ('sdn_layapan@gmail.com'), ('sdn_mitrabakti@gmail.com'), ('sdn_netrabudaya@gmail.com'), ('sdn_pagon@gmail.com'), ('sdn_pancabakti@gmail.com'), ('sdn_pantiwinaya@gmail.com'), ('sdn_panyingkiran@gmail.com'), ('sdn_parapatan@gmail.com'), ('sdn_pasirbungur_I@gmail.com'), ('sdn_pasirbungur_II@gmail.com'), ('sdn_purwadadi_I@gmail.com'), ('sdn_purwadadi_II@gmail.com'), ('sdn_purwajaya@gmail.com'), ('sdn_purwamekar@gmail.com'), ('sdn_purwasari@gmail.com'), ('sdn_purwawinaya@gmail.com'), ('sdn_ratnabudaya@gmail.com'), ('sdn_sanggarwinaya@gmail.com'), ('sdn_sarakansari@gmail.com'), ('aryatrilaksana6@gmail.com'), ('sdn_tarunakarya@gmail.com'), ('sdn_wanabudaya@gmail.com'), ('sdn_wanakerta@gmail.com'), ('sdn_wanaraja@gmail.com'), ('sdn_wargawinaya@gmail.com'))
--   select d.username, u.role from data d join public.users u on u.username = d.username;
--
-- 4. Akun yang DILEWATI karena sekolahnya sudah punya akun SEKOLAH:
--   select u.username, s.npsn, u.role from public.users u
--     join public.schools s on s.id = u.school_id where u.role = 'SEKOLAH' order by s.npsn;

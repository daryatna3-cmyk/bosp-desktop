-- BOSP PDF Mapper — skema SQLite lokal desktop (Tahap 1)
-- Tidak pernah dijalankan terhadap Supabase. Dipakai hanya oleh lib/db-local.js.
-- IDs disimpan sebagai TEXT (UUID string), waktu sebagai ISO-8601 TEXT,
-- JSON/JSONB sebagai TEXT JSON, dan angka uang sebagai REAL.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS kabupaten (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS kecamatan (
  id TEXT PRIMARY KEY,
  kabupaten_id TEXT NOT NULL REFERENCES kabupaten(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  nama TEXT NOT NULL,
  nama_normalized TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (kabupaten_id, nama_normalized)
);

CREATE TABLE IF NOT EXISTS schools (
  id TEXT PRIMARY KEY,
  npsn TEXT NOT NULL UNIQUE,
  nama_sekolah TEXT NOT NULL,
  nama_normalized TEXT NOT NULL,
  status TEXT,
  alamat TEXT,
  kecamatan_id TEXT NOT NULL REFERENCES kecamatan(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  provinsi TEXT,
  pagu REAL,
  salur_tahap_1 REAL,
  nomor_rekening TEXT,
  nama_rekening TEXT,
  nama_kepala TEXT,
  nip_kepala TEXT,
  nama_bendahara TEXT,
  nip_bendahara TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  source_row INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  role TEXT NOT NULL CHECK (role IN ('SUPER_ADMIN','ADMIN_KABUPATEN','ADMIN_KECAMATAN','SEKOLAH')),
  school_id TEXT REFERENCES schools(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  kecamatan_id TEXT REFERENCES kecamatan(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  kabupaten_id TEXT REFERENCES kabupaten(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  active INTEGER NOT NULL DEFAULT 1,
  last_login_at TEXT,
  must_change_password INTEGER NOT NULL DEFAULT 0,
  google_email TEXT,
  subscription_plan TEXT NOT NULL DEFAULT 'FREE' CHECK (upper(subscription_plan) IN ('FREE','PRO')),
  pro_until TEXT,
  free_upload_used INTEGER NOT NULL DEFAULT 0,
  free_download_used INTEGER NOT NULL DEFAULT 0,
  free_excel_download_used INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (
    (role = 'SUPER_ADMIN' AND school_id IS NULL AND kecamatan_id IS NULL AND kabupaten_id IS NULL) OR
    (role = 'ADMIN_KABUPATEN' AND school_id IS NULL AND kecamatan_id IS NULL AND kabupaten_id IS NOT NULL) OR
    (role = 'ADMIN_KECAMATAN' AND school_id IS NULL AND kecamatan_id IS NOT NULL AND kabupaten_id IS NOT NULL) OR
    (role = 'SEKOLAH' AND school_id IS NOT NULL AND kecamatan_id IS NULL AND kabupaten_id IS NULL)
  )
);

CREATE TABLE IF NOT EXISTS bosp_periods (
  id TEXT PRIMARY KEY,
  tahun_anggaran INTEGER NOT NULL CHECK (tahun_anggaran BETWEEN 2000 AND 2100),
  semester INTEGER NOT NULL CHECK (semester IN (1,2)),
  nama_periode TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','CLOSED','LOCKED')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (tahun_anggaran, semester)
);

CREATE TABLE IF NOT EXISTS admin_period_settings (
  scope_type TEXT NOT NULL CHECK (scope_type IN ('KABUPATEN','KECAMATAN')),
  scope_id TEXT NOT NULL,
  periode_id TEXT NOT NULL REFERENCES bosp_periods(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  tanggal_mulai TEXT,
  tanggal_akhir TEXT,
  set_by TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (scope_type, scope_id)
);

CREATE TABLE IF NOT EXISTS transaction_datasets (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  periode_id TEXT NOT NULL REFERENCES bosp_periods(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  dataset_type TEXT NOT NULL CHECK (dataset_type IN ('BKU','BHP')),
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','SYNCED','FORWARDED','VERIFIED','LOCKED')),
  source_filename TEXT,
  source_hash TEXT,
  parser_version TEXT,
  uploaded_by TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  uploaded_at TEXT,
  forwarded_by TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  forwarded_at TEXT,
  verified_by TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  verified_at TEXT,
  locked_by TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  locked_at TEXT,
  correction_state TEXT NOT NULL DEFAULT 'NONE',
  corrected_at TEXT,
  corrected_by TEXT,
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (school_id, periode_id, dataset_type)
);

CREATE TABLE IF NOT EXISTS bku (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  periode TEXT NOT NULL DEFAULT '',
  periode_id TEXT REFERENCES bosp_periods(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  dataset_id TEXT REFERENCES transaction_datasets(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  tanggal TEXT,
  kode_kegiatan TEXT,
  kode_rekening TEXT,
  nomor_bukti TEXT,
  uraian TEXT NOT NULL DEFAULT '',
  penerimaan REAL NOT NULL DEFAULT 0,
  pengeluaran REAL NOT NULL DEFAULT 0,
  saldo REAL,
  source_filename TEXT,
  source_row INTEGER,
  created_by TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  updated_by TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bhp (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  periode TEXT NOT NULL DEFAULT '',
  periode_id TEXT REFERENCES bosp_periods(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  dataset_id TEXT REFERENCES transaction_datasets(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  tanggal TEXT,
  kode_kegiatan TEXT,
  kode_rekening TEXT,
  nomor_bukti TEXT,
  id_barang TEXT,
  kdjns TEXT,
  uraian TEXT NOT NULL DEFAULT '',
  jumlah REAL NOT NULL DEFAULT 0,
  harga_satuan REAL NOT NULL DEFAULT 0,
  realisasi REAL NOT NULL DEFAULT 0,
  source_filename TEXT,
  source_row INTEGER,
  created_by TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  updated_by TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS arkas_datasets (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  periode_id TEXT NOT NULL REFERENCES bosp_periods(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'SYNCED' CHECK (status IN ('DRAFT','SYNCED','FORWARDED','VERIFIED','LOCKED')),
  rows TEXT NOT NULL DEFAULT '[]',
  source_filename TEXT,
  source_hash TEXT,
  parser_version TEXT,
  uploaded_by TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  uploaded_at TEXT,
  forwarded_by TEXT,
  forwarded_at TEXT,
  verified_by TEXT,
  verified_at TEXT,
  locked_by TEXT,
  locked_at TEXT,
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (school_id, periode_id)
);

CREATE TABLE IF NOT EXISTS audit_log (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  school_id TEXT REFERENCES schools(id) ON UPDATE CASCADE ON DELETE SET NULL,
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS email_reset_requests (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  npsn TEXT NOT NULL,
  kecamatan_id TEXT NOT NULL REFERENCES kecamatan(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  kabupaten_id TEXT NOT NULL REFERENCES kabupaten(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  target_user_id TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  legacy_sheet_row INTEGER,
  new_email TEXT NOT NULL,
  nama_kepala TEXT NOT NULL DEFAULT '',
  nip_kepala TEXT NOT NULL DEFAULT '',
  nama_bendahara TEXT NOT NULL DEFAULT '',
  nip_bendahara TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  reviewed_by TEXT REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
  reviewed_at TEXT,
  review_note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (target_user_id IS NOT NULL OR legacy_sheet_row IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS pro_orders (
  order_id TEXT PRIMARY KEY,
  user_id TEXT,
  school_id TEXT,
  npsn TEXT,
  nama_sekolah TEXT,
  plan TEXT NOT NULL DEFAULT 'PRO',
  period_months INTEGER NOT NULL DEFAULT 12 CHECK (period_months BETWEEN 1 AND 60),
  amount_dpp REAL NOT NULL,
  tax_rate REAL NOT NULL DEFAULT 0,
  amount_tax REAL NOT NULL DEFAULT 0,
  amount_gross REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','PAID','FAILED','EXPIRED','CANCELED','REFUNDED')),
  payment_type TEXT,
  midtrans_transaction_id TEXT,
  va_numbers TEXT,
  signature_verified INTEGER NOT NULL DEFAULT 0,
  raw_notification TEXT,
  pro_until_after TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  paid_at TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS users_google_email_unique ON users(lower(google_email)) WHERE google_email IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS users_one_school_account ON users(school_id) WHERE role = 'SEKOLAH';
CREATE UNIQUE INDEX IF NOT EXISTS email_reset_one_pending_school ON email_reset_requests(school_id) WHERE status = 'PENDING';
CREATE UNIQUE INDEX IF NOT EXISTS email_reset_email_case_insensitive ON email_reset_requests(lower(new_email)) WHERE status = 'PENDING';
CREATE INDEX IF NOT EXISTS idx_kecamatan_kabupaten ON kecamatan(kabupaten_id);
CREATE INDEX IF NOT EXISTS idx_schools_kecamatan ON schools(kecamatan_id);
CREATE INDEX IF NOT EXISTS idx_bku_dataset ON bku(dataset_id);
CREATE INDEX IF NOT EXISTS idx_bhp_dataset ON bhp(dataset_id);
CREATE INDEX IF NOT EXISTS idx_dataset_scope ON transaction_datasets(school_id, periode_id, dataset_type);
CREATE INDEX IF NOT EXISTS idx_dataset_status ON transaction_datasets(status);
CREATE INDEX IF NOT EXISTS idx_arkas_scope ON arkas_datasets(school_id, periode_id);
CREATE INDEX IF NOT EXISTS idx_audit_school_created ON audit_log(school_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_reset_scope_status ON email_reset_requests(kecamatan_id, kabupaten_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pro_orders_school ON pro_orders(school_id, created_at DESC);

PRAGMA user_version = 1;

-- Kredensial login yang disimpan di komputer ini (Tahap fitur: isi otomatis).
-- Isinya SANDI TERENKRIPSI (AES-256-GCM), bukan teks asli.
CREATE TABLE IF NOT EXISTS kredensial_lokal (
  username TEXT PRIMARY KEY,
  secret TEXT NOT NULL,
  diperbarui TEXT NOT NULL,
  updated_at TEXT
);

-- Ikatan perangkat ke SATU akun (permintaan pemilik: satu instalasi satu akun).
CREATE TABLE IF NOT EXISTS ikatan_perangkat (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  user_id TEXT,
  username TEXT NOT NULL,
  role TEXT,
  kecamatan_id TEXT,
  kabupaten_id TEXT,
  npsn TEXT,
  nama_sekolah TEXT,
  dibuat TEXT NOT NULL
);
-- Pendaftaran akun yang MENUNGGU persetujuan Admin Kecamatan (keputusan pemilik
-- 2026-12-01). Akun belum dibuat selama baris ini ada; kode persetujuan bertanda
-- tangan yang mencocokkan (npsn, nomor) barulah yang membuat akun.
CREATE TABLE IF NOT EXISTS pendaftaran_menunggu (
  id TEXT PRIMARY KEY,
  npsn TEXT NOT NULL,
  nama_sekolah TEXT,
  username TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  nomor TEXT NOT NULL,
  kode_pengajuan TEXT NOT NULL,
  kepala_sekolah TEXT,
  nip_kepala TEXT,
  bendahara TEXT,
  nip_bendahara TEXT,
  status TEXT NOT NULL DEFAULT 'MENUNGGU',
  dibuat TEXT NOT NULL,
  disetujui TEXT,
  kode_persetujuan TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_pendaftaran_menunggu_nomor ON pendaftaran_menunggu(nomor);
CREATE UNIQUE INDEX IF NOT EXISTS idx_pendaftaran_menunggu_npsn ON pendaftaran_menunggu(npsn) WHERE status = 'MENUNGGU';
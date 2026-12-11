// Supabase Edge Function: aktivasi-sekolah
//
// KENAPA FUNCTION INI ADA
// Versi desktop membuat akun DI MESIN SEKOLAH (bosp.db lokal). Supabase tidak
// pernah tahu sekolah itu ada, jadi saat mau sinkron server tidak punya cara
// menjawab "mesin ini sekolah mana". Function ini menjembatani itu TANPA
// mengubah alur buat akun: kode aktivasi 8 karakter yang sudah dipakai saat
// mendaftar dipakai sekali lagi sebagai TIKET, lalu ditukar dengan token
// perangkat yang acak dan bisa dicabut.
//
// YANG TIDAK BERUBAH
//   * Buat akun tetap wajib kode aktivasi, tetap diverifikasi LURING di aplikasi.
//   * Kode itu tetap menjadi catatan pemilik: sekolah mana yang sudah mendaftar.
//   * Tabel public.users TIDAK disentuh; tidak ada akun baru dibuat di sini.
//
// Deploy: supabase functions deploy aktivasi-sekolah --no-verify-jwt
// Secret:
//   BOSP_RAHASIA_AKTIVASI  (hex 64 karakter, SAMA dengan RAHASIA_AKTIVASI di
//                           lib/persetujuan-akun.js — jangan diubah, mengubahnya
//                           membuat semua kode yang sudah beredar tidak sah)
//   BOSP_KUNCI_ADMIN       (kunci untuk aksi admin: setujui / cabut / daftar)
//   BOSP_AKTIF_LANGSUNG    (opsional: "1" = aktivasi langsung AKTIF tanpa
//                           persetujuan admin. Kosong = MENUNGGU)
//
// ATURAN
//   * Kode dibandingkan dengan HMAC, tidak pernah disimpan.
//   * Token perangkat hanya dikembalikan sekali (saat aktivasi); yang disimpan
//     di basis data cuma SHA-256-nya.
//   * Aktivasi tidak pernah membuat atau mengubah baris di public.users.
//   * Semua galat dijawab dengan kode alasan, tanpa membocorkan rahasia.

const ALFABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PANJANG_KODE = 8;
const NPSN_RE = /^\d{6,12}$/;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
    },
  });
}

function env(nama: string): string {
  return String(Deno.env.get(nama) || '').trim();
}

function db(): { url: string; key: string } {
  const url = env('SUPABASE_URL');
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) throw new Error('SUPABASE_ENV_MISSING');
  return { url, key };
}

async function rest(path: string, init: RequestInit = {}) {
  const { url, key } = db();
  const res = await fetch(url + '/rest/v1/' + path, {
    ...init,
    headers: {
      apikey: key,
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const teks = await res.text();
  let isi: unknown = null;
  try { isi = teks ? JSON.parse(teks) : null; } catch (_) { isi = teks; }
  if (!res.ok) {
    const pesan = typeof isi === 'object' && isi && 'message' in isi
      ? String((isi as Record<string, unknown>).message)
      : 'REST_GAGAL';
    throw new Error('REST_' + res.status + ': ' + pesan);
  }
  return isi as never;
}

function hexKeByte(hex: string): Uint8Array {
  const bersih = hex.replace(/[^0-9a-fA-F]/g, '');
  if (bersih.length % 2 !== 0) throw new Error('RAHASIA_TIDAK_SAH');
  const keluar = new Uint8Array(bersih.length / 2);
  for (let i = 0; i < keluar.length; i += 1) {
    keluar[i] = parseInt(bersih.slice(i * 2, i * 2 + 2), 16);
  }
  return keluar;
}

/** Kode aktivasi 8 karakter — HARUS identik dengan lib/persetujuan-akun.js. */
async function kodeAktivasi(npsn: string): Promise<string> {
  const rahasia = env('BOSP_RAHASIA_AKTIVASI');
  if (!rahasia) throw new Error('BOSP_RAHASIA_AKTIVASI kosong');
  const kunci = await crypto.subtle.importKey(
    'raw',
    hexKeByte(rahasia),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const tanda = new Uint8Array(await crypto.subtle.sign(
    'HMAC',
    kunci,
    new TextEncoder().encode('AKTIVASI-' + PANJANG_KODE + '|' + npsn),
  ));
  let keluar = '';
  for (let i = 0; i < PANJANG_KODE; i += 1) keluar += ALFABET[tanda[i] % ALFABET.length];
  return keluar;
}

async function sha256Hex(teks: string): Promise<string> {
  const sidik = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(teks));
  return Array.from(new Uint8Array(sidik))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function tokenAcak(): string {
  const byte = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(byte).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function kodeSama(kiri: string, kanan: string): boolean {
  if (kiri.length !== kanan.length) return false;
  let beda = 0;
  for (let i = 0; i < kiri.length; i += 1) beda |= kiri.charCodeAt(i) ^ kanan.charCodeAt(i);
  return beda === 0;
}

function rapikanKode(teks: unknown): string {
  return String(teks == null ? '' : teks).toUpperCase().replace(/[^0-9A-Z]+/g, '');
}

type Sekolah = { id: string; npsn: string; nama_sekolah: string };

async function cariSekolah(npsn: string): Promise<Sekolah | null> {
  const baris = await rest(
    'schools?select=id,npsn,nama_sekolah&npsn=eq.' + encodeURIComponent(npsn) + '&limit=1',
    { method: 'GET' },
  ) as unknown as Sekolah[];
  return Array.isArray(baris) && baris.length ? baris[0] : null;
}

function aktifLangsung(): boolean {
  return env('BOSP_AKTIF_LANGSUNG') === '1';
}

/* ── Aksi sekolah: daftar ────────────────────────────────────────────────────
 * Masuk : { aksi: 'daftar', npsn, kode, sidik? }
 * Keluar: { ok, status, token?, npsn, nama_sekolah }
 * Token hanya dikirim saat aktivasi berhasil. Kalau status MENUNGGU, token tetap
 * diberikan supaya aplikasi tidak perlu aktivasi ulang setelah disetujui. */
async function daftar(body: Record<string, unknown>): Promise<Response> {
  const npsn = String(body.npsn || '').replace(/\D/g, '');
  if (!NPSN_RE.test(npsn)) return json({ ok: false, alasan: 'NPSN tidak sah.' }, 400);

  const kode = rapikanKode(body.kode);
  if (!new RegExp('^[' + ALFABET + ']{' + PANJANG_KODE + '}$').test(kode)) {
    return json({ ok: false, alasan: 'Kode aktivasi harus 8 karakter (tanpa huruf I, O, angka 0 dan 1).' }, 400);
  }

  let benar = '';
  try {
    benar = await kodeAktivasi(npsn);
  } catch (e) {
    return json({ ok: false, alasan: 'Rahasia aktivasi belum dipasang di server.', kodeAlasan: 'SERVER_BELUM_SIAP' }, 500);
  }
  if (!kodeSama(kode, benar)) {
    return json({ ok: false, alasan: 'Kode aktivasi tidak cocok untuk NPSN ' + npsn + '.', kodeAlasan: 'KODE_SALAH' }, 403);
  }

  const sekolah = await cariSekolah(npsn);
  if (!sekolah) {
    return json({ ok: false, alasan: 'NPSN tidak terdaftar di tabel schools.', kodeAlasan: 'NPSN_TIDAK_ADA' }, 404);
  }

  const sidik = String(body.sidik || '').slice(0, 120) || null;
  const token = tokenAcak();
  const tokenHash = await sha256Hex(token);
  const status = aktifLangsung() ? 'AKTIF' : 'MENUNGGU';

  /* Perangkat yang sama boleh aktivasi ulang (mis. aplikasi dipasang kembali):
   * baris lama dengan sidik yang sama dicabut dulu supaya tidak menumpuk. */
  if (sidik) {
    await rest(
      'perangkat_sekolah?school_id=eq.' + sekolah.id + '&sidik=eq.' + encodeURIComponent(sidik) + '&status=neq.DICABUT',
      { method: 'PATCH', body: JSON.stringify({ status: 'DICABUT', dicabut_pada: new Date().toISOString() }) },
    );
  }

  await rest('perangkat_sekolah', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      school_id: sekolah.id,
      npsn: sekolah.npsn,
      token_hash: tokenHash,
      status,
      sidik,
      disetujui_pada: status === 'AKTIF' ? new Date().toISOString() : null,
    }),
  });

  return json({
    ok: true,
    status,
    token,
    npsn: sekolah.npsn,
    nama_sekolah: sekolah.nama_sekolah,
    catatan: status === 'AKTIF'
      ? 'Perangkat aktif. Sinkron bisa dipakai.'
      : 'Menunggu persetujuan admin kecamatan. Data tetap bisa disiapkan luring.',
  });
}

/* ── Aksi admin ──────────────────────────────────────────────────────────────
 * Masuk : { aksi: 'setujui' | 'cabut' | 'daftar-perangkat', kunci, npsn, id? }
 * Kunci admin dibandingkan dengan secret BOSP_KUNCI_ADMIN. */
function kunciAdminSah(kunci: unknown): boolean {
  const asli = env('BOSP_KUNCI_ADMIN');
  if (!asli) return false;
  return kodeSama(String(kunci || ''), asli);
}

async function aksiAdmin(body: Record<string, unknown>): Promise<Response> {
  if (!kunciAdminSah(body.kunci)) {
    return json({ ok: false, alasan: 'Kunci admin tidak sah.' }, 403);
  }
  const aksi = String(body.aksi || '');

  if (aksi === 'daftar-perangkat') {
    const npsn = String(body.npsn || '').replace(/\D/g, '');
    const saring = npsn ? '&npsn=eq.' + npsn : '';
    const baris = await rest(
      'perangkat_sekolah?select=id,npsn,school_id,status,sidik,dibuat_pada,disetujui_pada,terakhir_lihat' +
      saring + '&order=dibuat_pada.desc&limit=200',
      { method: 'GET' },
    );
    return json({ ok: true, perangkat: baris });
  }

  if (aksi === 'setujui' || aksi === 'cabut') {
    const id = String(body.id || '').trim();
    const npsn = String(body.npsn || '').replace(/\D/g, '');
    if (!id && !npsn) return json({ ok: false, alasan: 'Isi id perangkat atau NPSN.' }, 400);
    const saring = id ? 'id=eq.' + encodeURIComponent(id) : 'npsn=eq.' + npsn + '&status=eq.MENUNGGU';
    const tambalan = aksi === 'setujui'
      ? { status: 'AKTIF', disetujui_pada: new Date().toISOString(), dicabut_pada: null }
      : { status: 'DICABUT', dicabut_pada: new Date().toISOString() };
    const hasil = await rest('perangkat_sekolah?' + saring, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(tambalan),
    });
    const jumlah = Array.isArray(hasil) ? hasil.length : 0;
    if (!jumlah) return json({ ok: false, alasan: 'Tidak ada perangkat yang cocok.' }, 404);
    return json({ ok: true, diubah: jumlah });
  }

  /* Setujui SEMUA perangkat yang masih MENUNGGU, sekali klik.
   *
   * Dipakai alat pembuat kode aktivasi di laptop kecamatan, bukan aplikasi
   * (keputusan pemilik 2026-12-10: persetujuan perangkat hanya di alat itu).
   * Tanpa saringan NPSN karena tujuannya membereskan seluruh antrean sekaligus.
   * Hanya baris MENUNGGU yang disentuh: AKTIF tidak diusik, DICABUT tetap
   * dicabut — mencabut bukan membatalkan pencabutan. */
  if (aksi === 'setujui-semua') {
    const hasil = await rest('perangkat_sekolah?status=eq.MENUNGGU', {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        status: 'AKTIF',
        disetujui_pada: new Date().toISOString(),
        dicabut_pada: null,
      }),
    });
    const jumlah = Array.isArray(hasil) ? hasil.length : 0;
    if (!jumlah) {
      return json({ ok: false, alasan: 'Tidak ada perangkat yang menunggu persetujuan.', kodeAlasan: 'TIDAK_ADA' }, 404);
    }
    return json({ ok: true, diubah: jumlah });
  }

  /* Hapus baris perangkat. Sengaja HANYA untuk perangkat yang tidak sedang
   * dipakai: MENUNGGU (salah daftar atau sisa uji) dan DICABUT (tokennya sudah
   * mati). Perangkat AKTIF harus dicabut lebih dulu — tanpa batas ini satu klik
   * salah bisa menghapus perangkat sekolah yang sedang dipakai, dan sekolah itu
   * harus aktivasi ulang tanpa penjelasan. */
  if (aksi === 'hapus') {
    const id = String(body.id || '').trim();
    if (!id) return json({ ok: false, alasan: 'Isi id perangkat.' }, 400);
    const sisa = await rest(
      'perangkat_sekolah?id=eq.' + encodeURIComponent(id) + '&status=in.(MENUNGGU,DICABUT)',
      { method: 'DELETE', headers: { Prefer: 'return=representation' } },
    );
    const jumlah = Array.isArray(sisa) ? sisa.length : 0;
    if (!jumlah) {
      return json({
        ok: false,
        alasan: 'Tidak ada perangkat yang cocok, atau perangkat masih AKTIF (cabut dulu).',
        kodeAlasan: 'TIDAK_ADA',
      }, 404);
    }
    return json({ ok: true, dihapus: jumlah });
  }

  return json({ ok: false, alasan: 'Aksi tidak dikenal.' }, 400);
}

/* Konfigurasi musik Drive untuk perangkat yang sudah AKTIF.
 *
 * Kunci service account hidup sebagai secret Supabase (MUSIK_SA_JSON dan
 * MUSIK_FOLDER_IDS) — tidak pernah masuk repo, installer, atau halaman web.
 * Yang boleh menerima hanya perangkat berstatus AKTIF; MENUNGGU dan DICABUT
 * ditolak, jadi membongkar aplikasi saja tidak cukup untuk mendapatkannya.
 * Kalau kunci bocor, cukup ganti secret di server lalu tekan "Perbarui" di
 * laptop sekolah: tidak perlu memasang ulang aplikasi. */
async function konfigurasiMusik(body: Record<string, unknown>): Promise<Response> {
  const token = String(body.token || '').trim();
  if (!token) return json({ ok: false, alasan: 'Token perangkat kosong.', kodeAlasan: 'TOKEN_KOSONG' }, 400);

  const hash = await sha256Hex(token);
  const baris = await rest('perangkat_sekolah?select=id,npsn,status&token_hash=eq.' + hash + '&limit=1');
  const perangkat = Array.isArray(baris) && baris.length ? baris[0] : null;
  if (!perangkat) {
    return json({ ok: false, alasan: 'Perangkat tidak dikenal.', kodeAlasan: 'TOKEN_TIDAK_DIKENAL' }, 401);
  }
  if (perangkat.status !== 'AKTIF') {
    return json({
      ok: false,
      alasan: 'Perangkat belum disetujui admin (' + String(perangkat.status || '') + ').',
      kodeAlasan: 'PERANGKAT_' + String(perangkat.status || 'TIDAK_AKTIF'),
    }, 403);
  }

  let kunci: unknown = null;
  try {
    kunci = JSON.parse(env('MUSIK_SA_JSON'));
  } catch (_) {
    kunci = null;
  }
  if (!kunci || typeof kunci !== 'object') {
    return json({ ok: false, alasan: 'Musik Drive belum diatur di server.', kodeAlasan: 'MUSIK_BELUM_DIATUR' }, 503);
  }
  const folderIds = env('MUSIK_FOLDER_IDS').split(',').map((s) => s.trim()).filter(Boolean);
  if (!folderIds.length) {
    return json({ ok: false, alasan: 'Folder Drive belum diatur di server.', kodeAlasan: 'FOLDER_KOSONG' }, 503);
  }
  return json({ ok: true, folder_ids: folderIds, kunci });
}

/* Keadaan perangkat dari tokennya saja — dipakai Worker musik sebagai pintu
 * masuk. Balasannya sengaja sangat kecil: tidak ada kunci, tidak ada data
 * sekolah, hanya status perangkat. Worker memanggil ini di setiap permintaan
 * lagu, jadi egress Supabase tetap hampir nol. */
async function cekToken(body: Record<string, unknown>): Promise<Response> {
  const token = String(body.token || '').trim();
  if (!token) return json({ ok: false, alasan: 'Token perangkat kosong.', kodeAlasan: 'TOKEN_KOSONG' }, 400);

  const hash = await sha256Hex(token);
  const baris = await rest('perangkat_sekolah?select=npsn,status&token_hash=eq.' + hash + '&limit=1');
  const perangkat = Array.isArray(baris) && baris.length ? (baris[0] as Record<string, unknown>) : null;
  if (!perangkat) {
    return json({ ok: false, alasan: 'Perangkat tidak dikenal.', kodeAlasan: 'TOKEN_TIDAK_DIKENAL' }, 401);
  }
  const status = String(perangkat.status || '');
  return json({
    ok: status === 'AKTIF',
    status,
    npsn: String(perangkat.npsn || ''),
    alasan: status === 'AKTIF' ? '' : 'Perangkat belum disetujui admin (' + status + ').',
    kodeAlasan: status === 'AKTIF' ? '' : 'PERANGKAT_' + status,
  }, status === 'AKTIF' ? 200 : 403);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return json({ ok: true });
  if (req.method !== 'POST') return json({ ok: false, alasan: 'Gunakan POST.' }, 405);

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch (_) {
    return json({ ok: false, alasan: 'Badan permintaan bukan JSON.' }, 400);
  }

  const aksi = String(body.aksi || 'daftar');
  try {
    if (aksi === 'daftar') return await daftar(body);
    if (aksi === 'konfigurasi-musik') return await konfigurasiMusik(body);
    if (aksi === 'cek-token') return await cekToken(body);
    if (aksi === 'setujui' || aksi === 'cabut' || aksi === 'daftar-perangkat' || aksi === 'hapus'
      || aksi === 'setujui-semua') {
      return await aksiAdmin(body);
    }
    return json({ ok: false, alasan: 'Aksi tidak dikenal.' }, 400);
  } catch (e) {
    /* Pesan galat tidak pernah memuat rahasia atau token. */
    const pesan = e instanceof Error ? e.message : 'GAGAL';
    console.error('[aktivasi-sekolah]', pesan);
    return json({ ok: false, alasan: 'Aktivasi gagal di server.', kodeAlasan: 'SERVER_GAGAL' }, 500);
  }
});

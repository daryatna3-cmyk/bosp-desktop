// Supabase Edge Function: pro-buat-pesanan
//
// Kenapa function ini ada: membuat transaksi Snap membutuhkan MIDTRANS_SERVER_KEY.
// Kunci itu tidak boleh ikut ke installer desktop (laptop sekolah bisa diperiksa
// siapa saja), jadi pembuatan transaksi dipindahkan ke sini. Kunci hanya hidup
// sebagai Function Secret.
//
// Aturan yang dipegang:
//   * Nominal DIHITUNG DI SINI dari konstanta, bukan dari kiriman klien.
//     Kalau klien boleh mengirim angka, siapa pun bisa membayar Rp1 untuk PRO.
//   * Baris pro_orders dibuat server-side dengan status PENDING sebelum Snap dipanggil.
//   * Server Key tidak pernah muncul di respons maupun di pesan galat.
//
// Deploy: supabase functions deploy pro-buat-pesanan
// Secret: supabase secrets set MIDTRANS_SERVER_KEY=... MIDTRANS_MODE=sandbox MIDTRANS_CLIENT_KEY=...

const PRO_PRICE_DPP = 149900; // lib/pro-pricing.js — keputusan 86
const PRO_PERIOD_MONTHS = 12; // keputusan 45
const PRO_TAX_RATE = 0.11; // tarif PPN yang diputuskan pemilik 2026-09-22

const SNAP_API: Record<string, string> = {
  sandbox: 'https://app.sandbox.midtrans.com/snap/v1/transactions',
  production: 'https://app.midtrans.com/snap/v1/transactions',
};

const JENIS_PAJAK = 'PPN';

function modeMidtrans(): string {
  const m = String(Deno.env.get('MIDTRANS_MODE') || 'sandbox').trim().toLowerCase();
  return m === 'production' ? 'production' : 'sandbox';
}

function bulatkan(n: number): number {
  if (!Number.isFinite(n) || n < 0) throw new Error('PRO_AMOUNT_INVALID');
  return Math.round(n);
}

/** Sama persis dengan hitungTagihan() di lib/pro-pricing.js. */
function hitungTagihan(tahun: number) {
  const jumlahTahun = Math.max(1, Math.min(3, Math.floor(Number(tahun) || 1)));
  const dpp = bulatkan(PRO_PRICE_DPP * jumlahTahun);
  const pajak = bulatkan(dpp * PRO_TAX_RATE);
  return {
    dpp,
    pajak,
    gross: dpp + pajak,
    bulan: jumlahTahun * PRO_PERIOD_MONTHS,
    tahun: jumlahTahun,
    taxRate: PRO_TAX_RATE,
    keteranganPajak: JENIS_PAJAK + ' ' + (PRO_TAX_RATE * 100).toFixed(0) + '%',
  };
}

/**
 * Nama metode dari aplikasi -> nilai `enabled_payments` Snap.
 *
 * `qris` adalah nama payment_type di Core API, BUKAN nilai Snap. Snap memakai
 * `other_qris` untuk QRIS dari bank/e-wallet mana pun. Kalau nilai yang tidak dikenal
 * dikirim, Snap tetap membuat transaksi tetapi daftar metodenya kosong dan halaman
 * pembayaran berkata "Metode pembayaran tidak tersedia" (bug 2026-12-02).
 */
const METODE_SNAP: Record<string, string> = {
  qris: 'other_qris',
};

function nilaiSnap(metode: string): string {
  const k = String(metode || '').trim().toLowerCase();
  return METODE_SNAP[k] || k;
}

/** Sama persis dengan buatOrderId() di lib/midtrans.js. */
function buatOrderId(npsn: string): string {
  const bersih = String(npsn || '').replace(/[^0-9]/g, '').slice(0, 12) || '00000000';
  const p = (n: number) => String(n).padStart(2, '0');
  const t = new Date();
  const cap = '' + t.getUTCFullYear() + p(t.getUTCMonth() + 1) + p(t.getUTCDate()) +
    p(t.getUTCHours()) + p(t.getUTCMinutes()) + p(t.getUTCSeconds());
  const acak = crypto.getRandomValues(new Uint8Array(3))
    .reduce((s, b) => s + b.toString(16).padStart(2, '0'), '');
  return ('BOSP-PRO-' + bersih + '-' + cap + '-' + acak).slice(0, 50);
}

/** Nama akun yang layak dipakai: email/nama akun biasa, atau kosong kalau aneh. */
function bersihkanUsername(nilai: unknown): string {
  const t = String(nilai || '').trim().toLowerCase();
  if (!/^[a-z0-9._@+-]{3,80}$/.test(t)) return '';
  return t;
}

/**
 * Mengembalikan akun SEKOLAH milik sekolah ini, dan membuatnya kalau belum ada.
 * Lihat catatan panjang di pemanggilnya (TAHAP 3) soal batas amannya.
 */
async function pastikanAkunSekolah(
  school: { id: string; npsn?: string; nama_sekolah?: string },
  body: Record<string, unknown>,
) {
  const kolom = 'select=id,username,google_email&limit=1';
  const jalur = 'users?school_id=eq.' + encodeURIComponent(school.id) + '&role=eq.SEKOLAH&' + kolom;
  const ada = await rest(jalur);
  const akunAda = Array.isArray(ada) ? ada[0] : null;
  if (akunAda) return akunAda;

  const npsn = String(school.npsn || '').replace(/[^0-9]/g, '');
  const dasar = bersihkanUsername(body.username) || ('sekolah.' + npsn + '@bosp.local');
  // Kalau username itu sudah dipakai akun lain, coba sekali lagi dengan akhiran unik.
  const calon = [dasar, dasar.replace('@', '+' + Date.now().toString(36) + '@')];
  let galatTerakhir: unknown = null;

  for (const username of calon) {
    try {
      const rows = await rest('users', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          username,
          role: 'SEKOLAH',
          school_id: school.id,
          active: true,
          subscription_plan: 'FREE',
          must_change_password: false,
        }),
      });
      const baris = Array.isArray(rows) ? rows[0] : rows;
      if (baris && (baris as { id?: string }).id) return baris;
    } catch (error) {
      galatTerakhir = error;
      const pesan = String((error && (error as Error).message) || '');
      // 23505 = kendala unik (username sudah dipakai). Selain itu tidak ada gunanya
      // diulang: teruskan apa adanya supaya sebabnya kelihatan di log.
      if (!pesan.includes('23505')) throw error;
    }
  }
  throw galatTerakhir || new Error('PRO_ACCOUNT_ENROLL_FAILED');
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info',
    },
  });
}

function db(): { url: string; key: string } {
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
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
  try {
    isi = teks ? JSON.parse(teks) : null;
  } catch (_) {
    isi = null;
  }
  if (!res.ok) throw new Error('DB_' + res.status + ': ' + teks.slice(0, 300));
  return isi;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return json({ ok: true });
  if (req.method !== 'POST') return json({ ok: false, code: 'METHOD_NOT_ALLOWED' }, 405);

  try {
    const body = await req.json().catch(() => ({}));
    const npsn = String(body.npsn || '').replace(/[^0-9]/g, '');
    if (!/^\d{6,12}$/.test(npsn)) {
      return json({ ok: false, code: 'NPSN_INVALID', error: 'NPSN tidak sah.' }, 400);
    }

    const serverKey = Deno.env.get('MIDTRANS_SERVER_KEY') || '';
    if (!serverKey) {
      return json({ ok: false, code: 'PRO_PAYMENT_NOT_CONFIGURED', error: 'Pembayaran belum siap: kunci Midtrans belum dipasang.' }, 503);
    }

    // Sekolah harus benar-benar ada di master — bukan sekadar diketik klien.
    const sekolah = await rest('schools?npsn=eq.' + encodeURIComponent(npsn) + '&select=id,npsn,nama_sekolah&limit=1');
    const school = Array.isArray(sekolah) ? sekolah[0] : null;
    if (!school) {
      return json({ ok: false, code: 'PRO_SEKOLAH_TIDAK_DITEMUKAN', error: 'Sekolah dengan NPSN itu tidak ada di master.' }, 404);
    }

    /* Akun sekolah dipakai sebagai user_id pemilik pesanan.
     *
     * TAHAP 3 (permintaan pemilik 2026-12-02): "supaya pembayaran berhasil untuk semua
     * sekolah". Dulu, sekolah yang ada di master tetapi belum punya baris `users`
     * ditolak PRO_ACCOUNT_NOT_LINKED — di produksi itu 1.023 dari 1.058 sekolah, jadi
     * hampir semua sekolah tidak bisa membayar. Sekarang akunnya dibuatkan di sini.
     *
     * Batas aman yang dipegang:
     *   - Sekolah TIDAK pernah dibuat dari function ini; hanya akun untuk sekolah yang
     *     memang sudah ada di master (baris di atas). Jadi tidak ada sekolah palsu.
     *   - Akun baru selalu FREE. PRO hanya menyala lewat notifikasi pembayaran yang
     *     tanda tangannya sah, bukan lewat function ini.
     *   - Tanpa kata sandi (password_hash NULL): akun ini tidak bisa dipakai login,
     *     hanya menjadi pemilik pesanan dan sasaran `pro_until`.
     */
    const user = await pastikanAkunSekolah(school, body);

    const tagihan = hitungTagihan(body.tahun);
    const orderId = buatOrderId(npsn);

    await rest('pro_orders', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({
        order_id: orderId,
        user_id: user.id,
        school_id: school.id,
        npsn: npsn,
        nama_sekolah: String(school.nama_sekolah || ''),
        plan: 'PRO',
        period_months: tagihan.bulan,
        amount_dpp: tagihan.dpp,
        tax_rate: tagihan.taxRate,
        amount_tax: tagihan.pajak,
        amount_gross: tagihan.gross,
        status: 'PENDING',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }),
    });

    const metode = String(body.metode || '').trim();
    const muatan: Record<string, unknown> = {
      transaction_details: { order_id: orderId, gross_amount: tagihan.gross },
      item_details: [{
        id: 'PRO-' + tagihan.bulan + '-BULAN',
        price: tagihan.gross,
        quantity: 1,
        name: ('PRO ' + tagihan.bulan + ' bulan').slice(0, 50),
      }],
      credit_card: { secure: true },
    };
    if (user.google_email) {
      muatan.customer_details = { first_name: String(school.nama_sekolah || 'Sekolah').slice(0, 20), email: String(user.google_email) };
    }
    // Satu metode saja -> Snap langsung masuk ke alur metode itu (perilaku web).
    if (metode) muatan.enabled_payments = [nilaiSnap(metode)];

    const snapRes = await fetch(SNAP_API[modeMidtrans()], {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + btoa(serverKey + ':'),
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(muatan),
    });
    const snapTeks = await snapRes.text();
    let snap: Record<string, unknown> | null = null;
    try {
      snap = JSON.parse(snapTeks);
    } catch (_) {
      snap = null;
    }
    if (!snapRes.ok || !snap || !snap.token) {
      const pesan = (snap && (snap.status_message || (Array.isArray(snap.error_messages) ? snap.error_messages.join('; ') : null))) ||
        ('HTTP ' + snapRes.status);
      // Jangan sertakan serverKey di pesan galat apa pun.
      return json({ ok: false, code: 'MIDTRANS_CREATE_FAILED', error: 'Gagal meminta pembayaran: ' + String(pesan).slice(0, 300), orderId }, 502);
    }

    return json({
      ok: true,
      orderId,
      mode: modeMidtrans(),
      dpp: tagihan.dpp,
      pajak: tagihan.pajak,
      taxRate: tagihan.taxRate,
      gross: tagihan.gross,
      bulan: tagihan.bulan,
      keteranganPajak: tagihan.keteranganPajak,
      metode: metode || null,
      token: snap.token,
      redirectUrl: snap.redirect_url || null,
      clientKey: Deno.env.get('MIDTRANS_CLIENT_KEY') || null,
    });
  } catch (error) {
    return json({ ok: false, code: 'PRO_ORDER_FAILED', error: String((error && error.message) || error).slice(0, 300) }, 500);
  }
});

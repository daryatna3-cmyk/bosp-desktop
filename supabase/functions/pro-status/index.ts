// Supabase Edge Function: pro-status
//
// Kenapa ada: aktivasi PRO lewat pembayaran terjadi di Supabase, sedangkan aplikasi
// desktop membaca status paket dari basis data LOKAL. Tanpa fungsi ini, sekolah yang
// sudah membayar tetap terlihat FREE saat aplikasi dipakai luring.
//
// Fungsi ini SENGAJA hanya membaca dan hanya mengembalikan tiga hal: plan, pro_until,
// dan apakah masih aktif. Tidak ada nama, email, atau data sekolah lain. Tidak ada
// service key yang dikirim balik ke pemanggil.
//
// Deploy: supabase functions deploy pro-status
// Pemanggil: desktop, saat online (lib/pro-status-sync.js). Tidak wajib berhasil —
// kalau jaringan mati, aplikasi tetap jalan dengan status yang tersimpan lokal.

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'authorization, content-type, apikey',
      'Cache-Control': 'no-store',
    },
  });
}

function db(): { url: string; key: string } {
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) throw new Error('SUPABASE_ENV_MISSING');
  return { url, key };
}

async function rest(path: string) {
  const { url, key } = db();
  const res = await fetch(url + '/rest/v1/' + path, {
    headers: { apikey: key, Authorization: 'Bearer ' + key },
  });
  const teks = await res.text();
  let isi: unknown = null;
  try {
    isi = teks ? JSON.parse(teks) : null;
  } catch (_) {
    isi = null;
  }
  if (!res.ok) throw new Error('DB_' + res.status + ': ' + teks.slice(0, 200));
  return isi;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return json({ ok: true });
  if (req.method !== 'GET' && req.method !== 'POST') return json({ ok: false, code: 'METHOD_NOT_ALLOWED' }, 405);

  try {
    let npsn = '';
    if (req.method === 'GET') {
      npsn = new URL(req.url).searchParams.get('npsn') || '';
    } else {
      const body = await req.json().catch(() => ({}));
      npsn = String((body as Record<string, unknown>).npsn || '');
    }
    npsn = String(npsn).replace(/[^0-9]/g, '');
    if (!/^\d{6,12}$/.test(npsn)) {
      return json({ ok: false, code: 'NPSN_INVALID', error: 'NPSN tidak sah.' }, 400);
    }

    const sekolah = await rest('schools?npsn=eq.' + encodeURIComponent(npsn) + '&select=id&limit=1');
    const school = Array.isArray(sekolah) ? sekolah[0] : null;
    if (!school) {
      return json({ ok: false, code: 'PRO_SEKOLAH_TIDAK_DITEMUKAN', error: 'NPSN tidak ada di master.' }, 404);
    }

    const akun = await rest(
      'users?school_id=eq.' + encodeURIComponent(String(school.id)) +
      '&role=eq.SEKOLAH&select=subscription_plan,pro_until&limit=1',
    );
    const user = Array.isArray(akun) ? akun[0] : null;
    if (!user) {
      return json({ ok: true, npsn, plan: 'FREE', proUntil: null, aktif: false, akun: false });
    }

    // Masa berlaku diperiksa, bukan dipercaya: kolom pro_until yang sudah lewat
    // berarti FREE walaupun subscription_plan masih tertulis PRO.
    const sampai = user.pro_until ? new Date(String(user.pro_until)) : null;
    const aktif = Boolean(sampai && !Number.isNaN(sampai.getTime()) && sampai.getTime() > Date.now());

    return json({
      ok: true,
      npsn,
      plan: aktif ? String(user.subscription_plan || 'PRO') : 'FREE',
      proUntil: user.pro_until || null,
      aktif,
      akun: true,
    });
  } catch (error) {
    return json({ ok: false, code: 'PRO_STATUS_GAGAL', error: String((error && error.message) || error).slice(0, 200) }, 500);
  }
});

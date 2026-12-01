// Supabase Edge Function: midtrans-notifikasi
//
// Ini pengganti webhook yang dulu harus hidup di VPS. Midtrans memanggil URL ini
// langsung, jadi tidak perlu server atau domain sendiri.
//
// WAJIB deploy tanpa verifikasi JWT (Midtrans tidak mengirim JWT):
//   supabase functions deploy midtrans-notifikasi --no-verify-jwt
// Lalu daftarkan URL-nya sebagai Payment Notification URL di dasbor Midtrans:
//   https://<project-ref>.supabase.co/functions/v1/midtrans-notifikasi
//
// Aturan yang dipegang:
//   * Notifikasi TIDAK dipercaya sebelum tanda tangannya cocok:
//     sha512(order_id + status_code + gross_amount + ServerKey).
//   * Nominal dicocokkan dengan baris pesanan, bukan dengan yang dikirim Midtrans.
//   * Aktivasi PRO dijalankan SEKALI. Penjaganya pro_until_after: kalau sudah terisi,
//     notifikasi ulang tidak mengaktifkan lagi.
//   * Aktivasi lewat RPC activate_pro (service_role), bukan tulis kolom langsung —
//     supaya aturan PRO tetap satu sumber.
//   * Redirect/klik di sisi klien tidak pernah jadi bukti pembayaran.

const API_STATUS: Record<string, string> = {
  sandbox: 'https://api.sandbox.midtrans.com',
  production: 'https://api.midtrans.com',
};

function modeMidtrans(): string {
  const m = String(Deno.env.get('MIDTRANS_MODE') || 'sandbox').trim().toLowerCase();
  return m === 'production' ? 'production' : 'sandbox';
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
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
      Prefer: 'return=representation',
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

async function rpc(nama: string, argumen: Record<string, unknown>) {
  const { url, key } = db();
  const res = await fetch(url + '/rest/v1/rpc/' + nama, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(argumen),
  });
  const teks = await res.text();
  let isi: unknown = null;
  try {
    isi = teks ? JSON.parse(teks) : null;
  } catch (_) {
    isi = null;
  }
  if (!res.ok) throw new Error('RPC_' + res.status + ': ' + teks.slice(0, 300));
  return isi;
}

function hex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function tandaTanganSah(orderId: string, statusCode: string, grossAmount: string, diterima: string): Promise<boolean> {
  const serverKey = Deno.env.get('MIDTRANS_SERVER_KEY') || '';
  if (!serverKey) throw new Error('MIDTRANS_NOT_CONFIGURED');
  const bahan = String(orderId) + String(statusCode) + String(grossAmount) + serverKey;
  const diharapkan = hex(await crypto.subtle.digest('SHA-512', new TextEncoder().encode(bahan)));
  const a = diharapkan.toLowerCase();
  const b = String(diterima || '').trim().toLowerCase();
  if (a.length !== b.length) return false;
  // Perbandingan waktu-tetap sederhana: panjang sudah sama, selisih per karakter.
  let beda = 0;
  for (let i = 0; i < a.length; i++) beda |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return beda === 0;
}

/** Terjemahan status Midtrans — sama dengan klasifikasi() di lib/midtrans.js. */
function klasifikasi(transactionStatus: string, fraudStatus: string): string {
  const s = String(transactionStatus || '').trim().toLowerCase();
  const f = String(fraudStatus || '').trim().toLowerCase();
  if (s === 'settlement') return 'PAID';
  if (s === 'capture') return f === 'accept' ? 'PAID' : 'FAILED';
  if (s === 'pending') return 'PENDING';
  if (s === 'deny' || s === 'cancel' || s === 'failure') return 'FAILED';
  if (s === 'expire') return 'EXPIRED';
  if (s === 'refund' || s === 'partial_refund' || s === 'chargeback') return 'REFUNDED';
  return 'PENDING';
}

/** activate_pro mengembalikan bentuk yang bisa berbeda (uuid/objek/array) — ambil tanggalnya. */
function ambilSampai(hasil: unknown): string | null {
  if (hasil == null) return null;
  if (typeof hasil === 'string') return hasil;
  if (Array.isArray(hasil)) return ambilSampai(hasil[0]);
  if (typeof hasil === 'object') {
    const o = hasil as Record<string, unknown>;
    for (const k of ['pro_until', 'pro_until_after', 'sampai']) {
      if (o[k]) return String(o[k]);
    }
    const nilai = Object.values(o)[0];
    return nilai == null ? null : String(nilai);
  }
  return null;
}

async function tanyaStatus(orderId: string): Promise<Record<string, unknown> | null> {
  const serverKey = Deno.env.get('MIDTRANS_SERVER_KEY') || '';
  if (!serverKey) return null;
  const res = await fetch(API_STATUS[modeMidtrans()] + '/v2/' + encodeURIComponent(orderId) + '/status', {
    headers: {
      Authorization: 'Basic ' + btoa(serverKey + ':'),
      Accept: 'application/json',
    },
  });
  if (!res.ok) return null;
  return await res.json().catch(() => null);
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ ok: false, code: 'METHOD_NOT_ALLOWED' }, 405);

  try {
    const body = await req.json().catch(() => null) as Record<string, unknown> | null;
    if (!body) return json({ ok: false, code: 'BODY_INVALID' }, 400);

    const orderId = String(body.order_id || '');
    const statusCode = String(body.status_code || '');
    const grossDikirim = String(body.gross_amount || '');

    // 1. Tanda tangan diperiksa lebih dulu — sebelum menyentuh database.
    const sah = await tandaTanganSah(orderId, statusCode, grossDikirim, String(body.signature_key || ''));
    if (!sah) {
      return json({ ok: false, code: 'SIGNATURE_INVALID' }, 401);
    }

    // 2. Pesanan harus benar-benar ada di database kita.
    const baris = await rest(
      'pro_orders?order_id=eq.' + encodeURIComponent(orderId) +
      '&select=order_id,user_id,school_id,npsn,status,amount_gross,period_months,pro_until_after,paid_at&limit=1',
    );
    const pesanan = Array.isArray(baris) ? baris[0] : null;
    if (!pesanan) {
      // Tidak ada gunanya Midtrans mengulang: pesanan ini bukan milik kita.
      return json({ ok: true, ignored: true, code: 'ORDER_NOT_FOUND' });
    }

    // 3. Nominal harus cocok dengan yang kita tagihkan.
    const tagihan = Number(pesanan.amount_gross);
    const dibayar = Number(grossDikirim);
    if (!Number.isFinite(tagihan) || !Number.isFinite(dibayar) || tagihan !== dibayar) {
      await rest('pro_orders?order_id=eq.' + encodeURIComponent(orderId), {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'FAILED',
          updated_at: new Date().toISOString(),
          raw_notification: { alasan: 'JUMLAH_TIDAK_COCOK', tagihan, dibayar },
        }),
      });
      return json({ ok: true, ignored: true, code: 'AMOUNT_MISMATCH', tagihan, dibayar });
    }

    // 4. Status pesanan mengikuti terjemahan resmi.
    let status = klasifikasi(String(body.transaction_status || ''), String(body.fraud_status || ''));
    const perubahan: Record<string, unknown> = {
      status,
      payment_type: body.payment_type ? String(body.payment_type) : null,
      midtrans_transaction_id: body.transaction_id ? String(body.transaction_id) : null,
      signature_verified: 1,
      // Bukti mentah disimpan untuk penyelidikan. signature_key dibuang: tanda tangan
      // tidak boleh disimpan, dan kolomnya tidak dibutuhkan untuk apa pun.
      raw_notification: (() => {
        const salinan: Record<string, unknown> = { ...body };
        delete salinan.signature_key;
        return salinan;
      })(),
      updated_at: new Date().toISOString(),
    };

    // 5. Aktivasi: hanya bila lunas DAN belum pernah diaktifkan.
    let sudahDiaktifkan = Boolean(pesanan.pro_until_after);
    if (status === 'PAID' && !sudahDiaktifkan) {
      let userId = pesanan.user_id as string | null;
      if (!userId && pesanan.school_id) {
        const akun = await rest(
          'users?school_id=eq.' + encodeURIComponent(String(pesanan.school_id)) +
          '&role=eq.SEKOLAH&select=id&limit=1',
        );
        userId = Array.isArray(akun) && akun[0] ? String(akun[0].id) : null;
      }
      if (userId) {
        const bulan = Math.max(1, Math.min(36, Number(pesanan.period_months) || 12));
        const hasil = await rpc('activate_pro', { p_user_id: userId, p_months: bulan });
        const sampai = ambilSampai(hasil);
        perubahan.pro_until_after = sampai;
        perubahan.paid_at = new Date().toISOString();
        sudahDiaktifkan = true;

        await rest('audit_log', {
          method: 'POST',
          body: JSON.stringify({
            actor_user_id: userId,
            action: 'PRO_AKTIVASI_MIDTRANS',
            entity_type: 'pro_orders',
            entity_id: orderId,
            school_id: pesanan.school_id,
            metadata: { bulan, sampai, order_id: orderId },
          }),
        }).catch(() => null); // audit bukan penghalang aktivasi
      } else {
        perubahan.raw_notification = { ...(perubahan.raw_notification as Record<string, unknown>), alasan: 'AKUN_SEKOLAH_TIDAK_DITEMUKAN' };
      }
    } else if (status === 'PAID' && sudahDiaktifkan) {
      // Pembayaran kedua untuk pesanan yang sama: jangan aktifkan dua kali,
      // tetapi tanyakan status sebenarnya supaya tidak menutupi penyimpangan.
      const nyata = await tanyaStatus(orderId);
      perubahan.raw_notification = {
        ...(perubahan.raw_notification as Record<string, unknown>),
        catatan: 'SUDAH_DIAKTIFKAN_SEBELUMNYA',
        status_midtrans: nyata ? nyata.transaction_status : null,
      };
    }

    await rest('pro_orders?order_id=eq.' + encodeURIComponent(orderId), {
      method: 'PATCH',
      body: JSON.stringify(perubahan),
    });

    return json({
      ok: true,
      status,
      orderId,
      sudahDiaktifkan,
      proUntil: perubahan.pro_until_after || pesanan.pro_until_after || null,
    });
  } catch (error) {
    // Balas 500 supaya Midtrans mengulang; pesannya tidak memuat kunci.
    return json({ ok: false, code: 'NOTIFIKASI_GAGAL', error: String((error && error.message) || error).slice(0, 300) }, 500);
  }
});

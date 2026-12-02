// Supabase Edge Function: pro-pesanan
//
// Kenapa function ini ada: desktop TIDAK memegang MIDTRANS_SERVER_KEY, sehingga
// tombol "Cek status pembayaran" dan "Batalkan pesanan" tidak bisa bertanya ke
// Midtrans dari perangkat sekolah. Dulu keduanya mati di desktop:
//   - /api/pro/sinkron berhenti di "status lokal" tanpa pernah memeriksa pesanan;
//   - /api/pro/batal langsung 503 karena kunci tidak ada.
// Function ini memegang kunci, menanyakan status sebenarnya ke Midtrans, dan
// menuliskan hasilnya ke pro_orders + users (lewat RPC activate_pro).
//
// Deploy: supabase functions deploy pro-pesanan --no-verify-jwt
// Secret: MIDTRANS_SERVER_KEY, MIDTRANS_MODE (sama dengan pro-buat-pesanan)
//
// Aturan yang dipegang:
//   * Nominal pesanan dicocokkan dengan yang ditagihkan. Beda nominal = tidak diaktifkan.
//   * Aktivasi hanya sekali: penjaganya pro_until_after.
//   * Pembatalan tidak pernah menghapus baris; statusnya jadi CANCELED.
//   * Kunci tidak pernah ikut di respons maupun pesan galat.

const API: Record<string, string> = {
  sandbox: 'https://api.sandbox.midtrans.com',
  production: 'https://api.midtrans.com',
};

function modeMidtrans(): string {
  const m = String(Deno.env.get('MIDTRANS_MODE') || 'sandbox').trim().toLowerCase();
  return m === 'production' ? 'production' : 'sandbox';
}

function kunciServer(): string {
  return Deno.env.get('MIDTRANS_SERVER_KEY') || '';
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

async function rpc(nama: string, isi: unknown) {
  const { url, key } = db();
  const res = await fetch(url + '/rest/v1/rpc/' + nama, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(isi ?? {}),
  });
  const teks = await res.text();
  let hasil: unknown = null;
  try {
    hasil = teks ? JSON.parse(teks) : null;
  } catch (_) {
    hasil = null;
  }
  if (!res.ok) throw new Error('RPC_' + res.status + ': ' + teks.slice(0, 300));
  return hasil;
}

/** Sama dengan klasifikasi() di lib/midtrans.js dan midtrans-notifikasi. */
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

/** activate_pro mengembalikan bentuk yang bisa berbeda (uuid/objek/array). */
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

type StatusMidtrans = 'OK' | 'NOT_FOUND' | 'ERROR';

/** Tanya Midtrans. 404 = mereka belum mengenal nomor ini (belum pilih metode). */
async function tanyaStatus(orderId: string): Promise<{ status: StatusMidtrans; data: Record<string, unknown> | null }> {
  const kunci = kunciServer();
  if (!kunci) throw new Error('MIDTRANS_NOT_CONFIGURED');
  const res = await fetch(API[modeMidtrans()] + '/v2/' + encodeURIComponent(orderId) + '/status', {
    headers: {
      Authorization: 'Basic ' + btoa(kunci + ':'),
      Accept: 'application/json',
    },
  });
  const data = await res.json().catch(() => null) as Record<string, unknown> | null;
  if (res.status === 404) return { status: 'NOT_FOUND', data };
  if (!res.ok) return { status: 'ERROR', data };
  return { status: 'OK', data };
}

async function batalkanDiMidtrans(orderId: string): Promise<boolean> {
  const kunci = kunciServer();
  const res = await fetch(API[modeMidtrans()] + '/v2/' + encodeURIComponent(orderId) + '/cancel', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + btoa(kunci + ':'),
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: '{}',
  });
  // 404 = belum ada transaksi yang bisa dibatalkan; 412 = sudah tidak bisa dibatalkan.
  return res.ok;
}

async function ambilPesanan(orderId: string) {
  const baris = await rest(
    'pro_orders?order_id=eq.' + encodeURIComponent(orderId) +
    '&select=order_id,user_id,school_id,npsn,status,amount_gross,period_months,pro_until_after,paid_at&limit=1',
  );
  return Array.isArray(baris) ? baris[0] || null : null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return json({ ok: true });
  if (req.method !== 'POST') return json({ ok: false, code: 'METHOD_NOT_ALLOWED' }, 405);

  try {
    const body = await req.json().catch(() => ({})) as Record<string, unknown>;
    const orderId = String(body.orderId || '').trim();
    const aksi = String(body.aksi || 'status').trim().toLowerCase();

    if (!/^BOSP-PRO-[0-9A-Za-z-]{4,46}$/.test(orderId)) {
      return json({ ok: false, code: 'ORDER_ID_INVALID', error: 'Nomor pesanan tidak sah.' }, 400);
    }
    if (!kunciServer()) {
      return json({ ok: false, code: 'PRO_PAYMENT_NOT_CONFIGURED', error: 'Pembayaran belum siap: kunci Midtrans belum dipasang.' }, 503);
    }

    const pesanan = await ambilPesanan(orderId);
    if (!pesanan) {
      return json({ ok: false, code: 'ORDER_NOT_FOUND', error: 'Pesanan itu tidak ada di server.' }, 404);
    }

    /* ---------------- BATALKAN ---------------- */
    if (aksi === 'batal') {
      if (pesanan.pro_until_after) {
        return json({ ok: false, code: 'PRO_ORDER_SUDAH_AKTIF', error: 'Pesanan ini sudah diaktifkan, jadi tidak bisa dibatalkan.' }, 409);
      }
      const { status, data } = await tanyaStatus(orderId);
      const statusMid = status === 'OK' && data ? klasifikasi(String(data.transaction_status || ''), String(data.fraud_status || '')) : 'PENDING';

      if (statusMid === 'PAID') {
        return json({
          ok: false,
          code: 'PRO_SUDAH_DIBAYAR',
          orderId,
          error: 'Pembayaran pesanan ini sudah masuk, jadi tidak dibatalkan. Paket diaktifkan lewat "Cek status pembayaran".',
        }, 409);
      }

      // PENDING (atau belum dikenal Midtrans) -> batalkan di Midtrans bila ada, lalu di sisi kita.
      if (status === 'OK') {
        const diMidtrans = await batalkanDiMidtrans(orderId);
        if (!diMidtrans && statusMid === 'PENDING') {
          // 412 = Midtrans menolak; jangan mengaku sudah batal.
          const cek = await tanyaStatus(orderId);
          const nyata = cek.status === 'OK' && cek.data
            ? klasifikasi(String(cek.data.transaction_status || ''), String(cek.data.fraud_status || ''))
            : 'PENDING';
          if (nyata === 'PAID') {
            return json({ ok: false, code: 'PRO_SUDAH_DIBAYAR', orderId, error: 'Pembayaran ternyata sudah masuk.' }, 409);
          }
        }
      }

      await rest('pro_orders?order_id=eq.' + encodeURIComponent(orderId), {
        method: 'PATCH',
        body: JSON.stringify({ status: 'CANCELED', updated_at: new Date().toISOString() }),
      });
      return json({ ok: true, orderId, status: 'CANCELED' });
    }

    /* ---------------- STATUS ---------------- */
    const { status, data } = await tanyaStatus(orderId);

    if (status === 'NOT_FOUND') {
      // Token Snap ada, tetapi belum ada transaksi: sekolah belum memilih metode.
      return json({ ok: true, orderId, status: 'PENDING', aktif: false, midtrans: 'NOT_FOUND', proUntil: null });
    }
    if (status === 'ERROR' || !data) {
      return json({ ok: false, code: 'MIDTRANS_TIDAK_TERBACA', error: 'Midtrans tidak bisa dibaca sekarang. Coba lagi sebentar lagi.' }, 502);
    }

    // Nominal harus sama dengan yang kita tagihkan, bukan yang dikirim Midtrans.
    const tagihan = Number(pesanan.amount_gross);
    const dibayar = Number(data.gross_amount);
    if (Number.isFinite(tagihan) && Number.isFinite(dibayar) && tagihan !== dibayar) {
      await rest('pro_orders?order_id=eq.' + encodeURIComponent(orderId), {
        method: 'PATCH',
        body: JSON.stringify({ status: 'FAILED', updated_at: new Date().toISOString(), raw_notification: { alasan: 'JUMLAH_TIDAK_COCOK', tagihan, dibayar } }),
      });
      return json({ ok: false, code: 'PRO_AMOUNT_MISMATCH', error: 'Jumlah pembayaran tidak cocok dengan tagihan.' }, 409);
    }

    let statusPesanan = klasifikasi(String(data.transaction_status || ''), String(data.fraud_status || ''));
    const perubahan: Record<string, unknown> = {
      status: statusPesanan,
      payment_type: data.payment_type ? String(data.payment_type) : null,
      midtrans_transaction_id: data.transaction_id ? String(data.transaction_id) : null,
      updated_at: new Date().toISOString(),
    };

    let sudahDiaktifkan = Boolean(pesanan.pro_until_after);
    if (statusPesanan === 'PAID' && !sudahDiaktifkan) {
      let userId = pesanan.user_id as string | null;
      if (!userId && pesanan.school_id) {
        const akun = await rest('users?school_id=eq.' + encodeURIComponent(String(pesanan.school_id)) + '&role=eq.SEKOLAH&select=id&limit=1');
        userId = Array.isArray(akun) && akun[0] ? String(akun[0].id) : null;
      }
      if (userId) {
        const bulan = Math.max(1, Math.min(36, Number(pesanan.period_months) || 12));
        const hasil = await rpc('activate_pro', { p_user_id: userId, p_months: bulan });
        perubahan.pro_until_after = ambilSampai(hasil);
        perubahan.paid_at = new Date().toISOString();
        sudahDiaktifkan = true;
        await rest('audit_log', {
          method: 'POST',
          body: JSON.stringify({
            actor_user_id: userId,
            action: 'PRO_AKTIVASI_CEK_STATUS',
            entity_type: 'pro_orders',
            entity_id: orderId,
            school_id: pesanan.school_id,
            metadata: { bulan, sampai: perubahan.pro_until_after, order_id: orderId },
          }),
        }).catch(() => null);
      }
    }

    await rest('pro_orders?order_id=eq.' + encodeURIComponent(orderId), {
      method: 'PATCH',
      body: JSON.stringify(perubahan),
    });

    return json({
      ok: true,
      orderId,
      status: statusPesanan,
      aktif: statusPesanan === 'PAID',
      sudahDiaktifkan,
      proUntil: perubahan.pro_until_after || pesanan.pro_until_after || null,
      paymentType: perubahan.payment_type || null,
    });
  } catch (error) {
    return json({ ok: false, code: 'PRO_PESANAN_GAGAL', error: String((error && (error as Error).message) || error).slice(0, 300) }, 500);
  }
});

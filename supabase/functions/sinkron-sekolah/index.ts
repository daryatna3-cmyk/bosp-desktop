// Supabase Edge Function: sinkron-sekolah
//
// KENAPA FUNCTION INI ADA
// Aplikasi desktop tidak memegang service_role, sedangkan RPC
// replace_transaction_dataset hanya boleh dipanggil service_role. Function ini
// memegang kuncinya, memverifikasi token perangkat, lalu memanggil RPC itu
// dengan school_id yang DIPEROLEH DARI TOKEN — bukan dari apa pun yang dikirim
// klien. Jadi satu sekolah tidak bisa menulis data sekolah lain.
//
// Deploy: supabase functions deploy sinkron-sekolah --no-verify-jwt
// Secret: tidak ada tambahan (memakai SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
//         bawaan Edge Function)
//
// ATURAN
//   * Token dicocokkan lewat SHA-256; token asli tidak pernah disimpan.
//   * Status perangkat harus AKTIF. MENUNGGU/DICABUT ditolak.
//   * Array kosong TIDAK dikirim ke RPC, karena RPC itu menghapus lalu menulis —
//     mengirim array kosong sama dengan mengosongkan dataset sekolah.
//   * Respons tidak pernah memuat token, kunci, atau kredensial.

const MAKS_BARIS = 20000;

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

async function sha256Hex(teks: string): Promise<string> {
  const sidik = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(teks));
  return Array.from(new Uint8Array(sidik))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

type Perangkat = { id: string; school_id: string; npsn: string; status: string };

async function perangkatDariToken(token: string): Promise<Perangkat | null> {
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const hash = await sha256Hex(token);
  const baris = await rest(
    'perangkat_sekolah?select=id,school_id,npsn,status&token_hash=eq.' + hash + '&limit=1',
    { method: 'GET' },
  ) as unknown as Perangkat[];
  return Array.isArray(baris) && baris.length ? baris[0] : null;
}

type Periode = { id: string; tahun_anggaran: number; semester: number };

async function periodeId(tahun: number, semester: number): Promise<Periode | null> {
  const baris = await rest(
    'bosp_periods?select=id,tahun_anggaran,semester&tahun_anggaran=eq.' + tahun +
    '&semester=eq.' + semester + '&limit=1',
    { method: 'GET' },
  ) as unknown as Periode[];
  return Array.isArray(baris) && baris.length ? baris[0] : null;
}

async function tulisDataset(
  schoolId: string,
  periode: string,
  jenis: 'BKU' | 'BHP',
  baris: unknown[],
  sumber: Record<string, unknown>,
): Promise<number> {
  await rest('rpc/replace_transaction_dataset', {
    method: 'POST',
    body: JSON.stringify({
      p_school_id: schoolId,
      p_periode_id: periode,
      p_dataset_type: jenis,
      p_rows: baris,
      p_source_filename: String(sumber.nama_berkas || '').slice(0, 200) || null,
      p_source_hash: String(sumber.hash || '').slice(0, 128) || null,
      p_parser_version: String(sumber.versi_parser || 'desktop-1').slice(0, 60),
      p_uploaded_by: null,
      p_metadata: sumber.metadata && typeof sumber.metadata === 'object' ? sumber.metadata : {},
    }),
  });
  return baris.length;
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

  try {
    const token = String(body.token || '').trim().toLowerCase();
    const perangkat = await perangkatDariToken(token);
    if (!perangkat) {
      return json({ ok: false, alasan: 'Token perangkat tidak dikenal.', kodeAlasan: 'TOKEN_TIDAK_DIKENAL' }, 401);
    }
    /* Aplikasi menanyakan status saja (mis. setelah admin kecamatan menyetujui).
     * Dijawab sebelum pemeriksaan status, supaya MENUNGGU pun bisa dilaporkan
     * apa adanya, bukan sebagai galat. */
    if (body.hanyaStatus === true) {
      return json({
        ok: true,
        status: perangkat.status,
        npsn: perangkat.npsn,
        catatan: perangkat.status === 'AKTIF'
          ? 'Perangkat aktif.'
          : perangkat.status === 'MENUNGGU'
            ? 'Menunggu persetujuan admin kecamatan.'
            : 'Perangkat sudah dicabut.',
      });
    }

    if (perangkat.status !== 'AKTIF') {
      return json({
        ok: false,
        alasan: perangkat.status === 'MENUNGGU'
          ? 'Perangkat belum disetujui admin kecamatan.'
          : 'Perangkat sudah dicabut.',
        kodeAlasan: 'PERANGKAT_' + perangkat.status,
      }, 403);
    }

    const tahun = Number(body.tahun);
    const semester = Number(body.semester);
    if (!Number.isInteger(tahun) || !Number.isInteger(semester) || semester < 1 || semester > 2) {
      return json({ ok: false, alasan: 'Tahun/semester tidak sah.' }, 400);
    }

    const periode = await periodeId(tahun, semester);
    if (!periode) {
      return json({ ok: false, alasan: 'Periode ' + tahun + ' semester ' + semester + ' belum ada di bosp_periods.', kodeAlasan: 'PERIODE_TIDAK_ADA' }, 404);
    }

    const bku = Array.isArray(body.bku) ? body.bku : [];
    const bhp = Array.isArray(body.bhp) ? body.bhp : [];
    if (bku.length > MAKS_BARIS || bhp.length > MAKS_BARIS) {
      return json({ ok: false, alasan: 'Baris melebihi batas ' + MAKS_BARIS + ' per dataset.' }, 413);
    }
    if (!bku.length && !bhp.length) {
      return json({ ok: false, alasan: 'Tidak ada baris untuk dikirim.', kodeAlasan: 'KOSONG' }, 400);
    }

    const sumber = (body.sumber && typeof body.sumber === 'object') ? body.sumber as Record<string, unknown> : {};
    const hasil: Record<string, number> = {};

    if (bku.length) hasil.bku = await tulisDataset(perangkat.school_id, periode.id, 'BKU', bku, sumber);
    if (bhp.length) hasil.bhp = await tulisDataset(perangkat.school_id, periode.id, 'BHP', bhp, sumber);

    await rest('perangkat_sekolah?id=eq.' + perangkat.id, {
      method: 'PATCH',
      body: JSON.stringify({ terakhir_lihat: new Date().toISOString() }),
    });

    return json({
      ok: true,
      npsn: perangkat.npsn,
      periode: { tahun, semester, id: periode.id },
      ditulis: hasil,
      catatan: 'Dataset diganti untuk periode ini. Data lama pada periode yang sama tidak disimpan sebagai versi.',
    });
  } catch (e) {
    const pesan = e instanceof Error ? e.message : 'GAGAL';
    console.error('[sinkron-sekolah]', pesan);
    return json({ ok: false, alasan: 'Sinkron gagal di server.', kodeAlasan: 'SERVER_GAGAL' }, 500);
  }
});

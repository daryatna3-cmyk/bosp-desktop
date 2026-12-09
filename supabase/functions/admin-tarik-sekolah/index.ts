// Supabase Edge Function: admin-tarik-sekolah
//
// KENAPA FUNCTION INI ADA
// Data yang dikirim sekolah (lewat sinkron-sekolah) mendarat di Supabase, tapi
// laptop Admin Kecamatan punya basis data SENDIRI (SQLite lokal) dan tidak
// pernah mengambilnya. Akibatnya panel "Kelengkapan Paket" di tab Impor selalu
// menampilkan 0 sekolah masuk, dan tombol "Teruskan ke Kabupaten" tidak punya
// apa pun untuk diteruskan.
//
// Aplikasi desktop tidak memegang service_role dan RLS menolak anon key, jadi
// pembacaan lintas sekolah harus lewat function ini. Ia memegang service_role,
// memeriksa KUNCI ADMIN, lalu mengembalikan dataset untuk NPSN yang diminta.
//
// Deploy: supabase functions deploy admin-tarik-sekolah --no-verify-jwt
// Secret: BOSP_KUNCI_ADMIN  (sama dengan yang dipakai aktivasi-sekolah)
//
// ATURAN
//   * Semua permintaan wajib membawa kunci admin yang sah. Tanpa itu 403.
//   * Yang dikembalikan hanya NPSN yang diminta; daftar NPSN disusun aplikasi
//     dari master sekolah kecamatan itu, jadi cakupannya tidak meluas sendiri.
//   * Hanya dataset yang sudah layak dibaca (SYNCED/FORWARDED/VERIFIED/LOCKED).
//     DRAFT tidak pernah ikut.
//   * Batas keras: 80 sekolah, 20000 baris per dataset. Kalau lebih, sisanya
//     dilaporkan lewat `dipotong` — bukan dipotong diam-diam.
//   * Respons tidak pernah memuat kunci, token, atau kredensial.

const MAKS_SEKOLAH = 80;
const MAKS_BARIS = 20000;
const BATCH_ID = 20;
const STATUS_LAYAK = ['SYNCED', 'FORWARDED', 'VERIFIED', 'LOCKED'];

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

/* Perbandingan kunci lewat sidik SHA-256: panjangnya selalu 64 karakter, jadi
 * waktu banding tidak membocorkan berapa huruf awal yang sudah benar. */
async function kunciSah(kunci: unknown): Promise<boolean> {
  const asli = env('BOSP_KUNCI_ADMIN');
  if (!asli) return false;
  const dikirim = String(kunci || '');
  if (!dikirim) return false;
  const [a, b] = await Promise.all([sha256Hex(asli), sha256Hex(dikirim)]);
  let beda = 0;
  for (let i = 0; i < a.length; i += 1) beda |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return beda === 0;
}

function potong(teks: unknown, panjang: number): string | null {
  const s = String(teks == null ? '' : teks).trim();
  return s ? s.slice(0, panjang) : null;
}

type Sekolah = { id: string; npsn: string; nama_sekolah: string };
type Dataset = {
  id: string;
  school_id: string;
  periode_id: string;
  dataset_type: string;
  status: string;
  source_filename: string | null;
  source_hash: string | null;
  parser_version: string | null;
  uploaded_at: string | null;
  updated_at: string | null;
  metadata: Record<string, unknown> | null;
};

function pecah<T>(daftar: T[], ukuran: number): T[][] {
  const keluar: T[][] = [];
  for (let i = 0; i < daftar.length; i += ukuran) keluar.push(daftar.slice(i, i + ukuran));
  return keluar;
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
    if (!(await kunciSah(body.kunci))) {
      return json({ ok: false, alasan: 'Kunci admin tidak sah.', kodeAlasan: 'KUNCI_SALAH' }, 403);
    }

    const tahun = Number(body.tahun);
    const semester = Number(body.semester);
    if (!Number.isInteger(tahun) || tahun < 2000 || tahun > 2100 || ![1, 2].includes(semester)) {
      return json({ ok: false, alasan: 'Tahun/semester tidak sah.' }, 400);
    }

    const diminta = Array.isArray(body.npsn)
      ? [...new Set((body.npsn as unknown[]).map((v) => String(v ?? '').replace(/\D/g, '')).filter(Boolean))]
      : [];
    if (!diminta.length) {
      return json({ ok: false, alasan: 'Daftar NPSN kosong.' }, 400);
    }
    if (diminta.length > MAKS_SEKOLAH) {
      return json({
        ok: false,
        alasan: 'Terlalu banyak sekolah dalam satu tarikan (maksimal ' + MAKS_SEKOLAH + ').',
      }, 413);
    }

    /* Periode: kalau belum ada di server, tidak ada yang bisa ditarik. Jangan
     * membuat periode baru dari sini — periode adalah keputusan admin. */
    const periode = await rest(
      'bosp_periods?select=id,tahun_anggaran,semester,nama_periode&tahun_anggaran=eq.' + tahun +
      '&semester=eq.' + semester + '&limit=1',
      { method: 'GET' },
    ) as unknown as { id: string; tahun_anggaran: number; semester: number; nama_periode: string }[];
    if (!Array.isArray(periode) || !periode.length) {
      return json({
        ok: false,
        alasan: 'Periode ' + tahun + '-S' + semester + ' belum ada di server.',
        kodeAlasan: 'PERIODE_KOSONG',
      }, 404);
    }
    const periodeId = periode[0].id;

    /* Sekolah dicocokkan lewat NPSN. NPSN yang tidak ada di master pusat
     * dilaporkan di `dilewati` supaya admin tahu master lokalnya berbeda. */
    const sekolah = await rest(
      'schools?select=id,npsn,nama_sekolah&npsn=in.(' + diminta.join(',') + ')&limit=' + MAKS_SEKOLAH,
      { method: 'GET' },
    ) as unknown as Sekolah[];
    const daftarSekolah = Array.isArray(sekolah) ? sekolah : [];
    const adaNpsn = new Set(daftarSekolah.map((s) => String(s.npsn).trim()));
    const dilewati = diminta
      .filter((n) => !adaNpsn.has(n))
      .map((n) => ({ npsn: n, alasan: 'NPSN tidak ada di master pusat.' }));
    if (!daftarSekolah.length) {
      return json({ ok: true, periode: periode[0], sekolah: [], dilewati, dipotong: false });
    }

    const idSekolah = daftarSekolah.map((s) => s.id);
    const datasets: Dataset[] = [];
    for (const kumpulan of pecah(idSekolah, BATCH_ID * 5)) {
      const baris = await rest(
        'transaction_datasets?select=id,school_id,periode_id,dataset_type,status,source_filename,source_hash,' +
        'parser_version,uploaded_at,updated_at,metadata' +
        '&periode_id=eq.' + periodeId +
        '&school_id=in.(' + kumpulan.join(',') + ')' +
        '&status=in.(' + STATUS_LAYAK.join(',') + ')&limit=1000',
        { method: 'GET' },
      ) as unknown as Dataset[];
      if (Array.isArray(baris)) datasets.push(...baris);
    }

    /* Baris diambil per jenis dalam beberapa permintaan, bukan satu permintaan
     * per dataset: 30 sekolah x 2 jenis kalau satu-satu jadi 60 perjalanan. */
    const rowsPerDataset = new Map<string, unknown[]>();
    let dipotong = false;
    for (const jenis of ['BKU', 'BHP'] as const) {
      const ids = datasets
        .filter((d) => String(d.dataset_type).toUpperCase() === jenis)
        .map((d) => d.id);
      if (!ids.length) continue;
      const kolom = jenis === 'BKU'
        ? 'dataset_id,tanggal,kode_kegiatan,kode_rekening,nomor_bukti,uraian,penerimaan,pengeluaran,saldo,source_row'
        : 'dataset_id,tanggal,kode_kegiatan,kode_rekening,nomor_bukti,id_barang,uraian,jumlah,harga_satuan,realisasi,source_row';
      const tabel = jenis === 'BKU' ? 'bku' : 'bhp';
      for (const kumpulan of pecah(ids, BATCH_ID)) {
        const baris = await rest(
          tabel + '?select=' + kolom +
          '&dataset_id=in.(' + kumpulan.join(',') + ')' +
          '&order=dataset_id.asc,source_row.asc.nullslast&limit=' + MAKS_BARIS,
          { method: 'GET' },
        ) as unknown as Record<string, unknown>[];
        for (const r of Array.isArray(baris) ? baris : []) {
          const kunci = String(r.dataset_id || '');
          if (!kunci) continue;
          const isi = rowsPerDataset.get(kunci) || [];
          if (isi.length >= MAKS_BARIS) { dipotong = true; continue; }
          isi.push(r);
          rowsPerDataset.set(kunci, isi);
        }
      }
    }

    const perSekolah = new Map<string, Record<string, unknown>>();
    for (const s of daftarSekolah) {
      perSekolah.set(String(s.id), {
        npsn: String(s.npsn).trim(),
        school_id: s.id,
        nama_sekolah: s.nama_sekolah,
        datasets: [],
      });
    }

    for (const d of datasets) {
      const wadah = perSekolah.get(String(d.school_id));
      if (!wadah) continue;
      const baris = rowsPerDataset.get(d.id) || [];
      /* Dataset tanpa baris tidak dikirim: menulis dataset kosong akan
       * menghapus data sekolah di laptop kecamatan. */
      if (!baris.length) continue;
      (wadah.datasets as unknown[]).push({
        dataset_type: String(d.dataset_type).toUpperCase(),
        status: String(d.status).toUpperCase(),
        source_filename: potong(d.source_filename, 200),
        source_hash: potong(d.source_hash, 128),
        parser_version: potong(d.parser_version, 60),
        uploaded_at: d.uploaded_at,
        updated_at: d.updated_at,
        metadata: d.metadata && typeof d.metadata === 'object' ? d.metadata : {},
        rows: baris.map((r) => {
          const salinan: Record<string, unknown> = { ...r };
          delete salinan.dataset_id;
          return salinan;
        }),
      });
    }

    const keluar = [...perSekolah.values()]
      .filter((s) => (s.datasets as unknown[]).length > 0)
      .map((s) => {
        const pertama = (s.datasets as Record<string, unknown>[])[0] || {};
        return {
          ...s,
          status: pertama.status || null,
          uploaded_at: pertama.uploaded_at || null,
        };
      });

    return json({
      ok: true,
      periode: periode[0],
      sekolah: keluar,
      dilewati,
      dipotong,
    });
  } catch (e) {
    /* Pesan galat tidak pernah memuat kunci atau kredensial. */
    const pesan = e instanceof Error ? e.message : 'GAGAL';
    return json({ ok: false, alasan: 'Penarikan gagal: ' + pesan }, 500);
  }
});

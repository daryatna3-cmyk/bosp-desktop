/* Worker musik BOSP — perantara antara laptop sekolah dan folder Google Drive.
 *
 * KENAPA ADA
 * Sampai 3.1.0, kunci service account ikut disimpan di tiap laptop sekolah.
 * Enkripsinya tidak menolong karena kunci pembukanya ada di folder yang sama,
 * jadi siapa pun yang memegang laptop itu bisa menyalin seluruh pustaka lagu.
 * Worker ini memindahkan kunci itu ke satu tempat: laptop hanya membawa token
 * perangkat, dan Worker yang mengambil lagu dari Drive.
 *
 * YANG DIPEGANG WORKER (semua sebagai secret, tidak pernah ke laptop):
 *   MUSIK_SA_JSON     kunci service account (JSON utuh)
 *   MUSIK_FOLDER_IDS  daftar folder, dipisah koma
 *   SUPABASE_URL      alamat proyek Supabase
 *   SUPABASE_ANON     kunci anon (publik) untuk memanggil Edge Function
 *
 * PINTU
 *   GET /status    keadaan perangkat saja, tanpa menyentuh Drive
 *   GET /daftar    daftar lagu dari folder yang dikonfigurasi
 *   GET /alirkan   siarkan satu lagu, header Range diteruskan apa adanya
 *
 * Semua pintu wajib membawa header "Authorization: Bearer <token perangkat>".
 */

const SCOPE = 'https://www.googleapis.com/auth/drive.readonly';
const EKSTENSI = new Set(['.mp3', '.m4a', '.aac', '.ogg', '.oga', '.opus', '.wav', '.flac', '.weba']);
const MAKS_BERKAS = 800;

let cacheToken = { nilai: '', sampai: 0 };
let cachePerangkat = new Map();

/* ---------- pembantu ---------- */

function keB64url(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let biner = '';
  for (let i = 0; i < arr.length; i += 1) biner += String.fromCharCode(arr[i]);
  return btoa(biner).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function teksB64url(teks) {
  return keB64url(new TextEncoder().encode(teks));
}

function pemKeBuffer(pem) {
  const isi = String(pem || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const biner = atob(isi);
  const buf = new Uint8Array(biner.length);
  for (let i = 0; i < biner.length; i += 1) buf[i] = biner.charCodeAt(i);
  return buf.buffer;
}

function folderDariEnv(env) {
  return String(env.MUSIK_FOLDER_IDS || '')
    .split(',').map((s) => s.trim()).filter(Boolean);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function tokenDariPermintaan(request) {
  const auth = request.headers.get('Authorization') || '';
  const cocok = /^Bearer\s+(.+)$/i.exec(auth.trim());
  return cocok ? cocok[1].trim() : '';
}

/* ---------- Google: token akses dari kunci service account ---------- */

async function aksesGoogle(env) {
  if (cacheToken.nilai && Date.now() < cacheToken.sampai) return cacheToken.nilai;

  let sa;
  try {
    sa = JSON.parse(env.MUSIK_SA_JSON || '');
  } catch (_) {
    throw new Error('MUSIK_SA_JSON tidak terbaca sebagai JSON.');
  }
  if (!sa || !sa.private_key || !sa.client_email) {
    throw new Error('MUSIK_SA_JSON tidak memuat private_key / client_email.');
  }

  const kunci = await crypto.subtle.importKey(
    'pkcs8',
    pemKeBuffer(sa.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );

  const sekarang = Math.floor(Date.now() / 1000);
  const kepala = { alg: 'RS256', typ: 'JWT' };
  if (sa.private_key_id) kepala.kid = sa.private_key_id;
  const klaim = {
    iss: sa.client_email,
    scope: SCOPE,
    aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
    iat: sekarang,
    exp: sekarang + 3600,
  };
  const dasar = teksB64url(JSON.stringify(kepala)) + '.' + teksB64url(JSON.stringify(klaim));
  const tanda = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kunci, new TextEncoder().encode(dasar));
  const jwt = dasar + '.' + keB64url(tanda);

  const res = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') +
      '&assertion=' + encodeURIComponent(jwt),
  });
  const isi = await res.json().catch(() => ({}));
  if (!isi.access_token) {
    throw new Error('Google menolak kunci service account: ' +
      (isi.error_description || isi.error || ('HTTP ' + res.status)));
  }
  cacheToken = {
    nilai: isi.access_token,
    sampai: Date.now() + Math.max(60, Number(isi.expires_in || 3600) - 120) * 1000,
  };
  return cacheToken.nilai;
}

async function driveJson(akses, jalur) {
  const res = await fetch('https://www.googleapis.com/drive/v3/' + jalur, {
    headers: { Authorization: 'Bearer ' + akses },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

/* ---------- perangkat ---------- */

/** Menanyakan keadaan perangkat ke Edge Function, dengan singgahan pendek
 *  supaya satu pemutaran tidak memanggil Supabase berkali-kali. */
async function cekPerangkat(env, token) {
  const kunciCache = token.slice(-24);
  const tersimpan = cachePerangkat.get(kunciCache);
  if (tersimpan && Date.now() < tersimpan.sampai) return tersimpan.nilai;

  const res = await fetch(String(env.SUPABASE_URL || '').replace(/\/+$/, '') + '/functions/v1/aktivasi-sekolah', {
    method: 'POST',
    headers: {
      apikey: env.SUPABASE_ANON,
      Authorization: 'Bearer ' + env.SUPABASE_ANON,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ aksi: 'cek-token', token }),
  });
  const isi = await res.json().catch(() => ({}));
  const hasil = {
    ok: Boolean(isi && isi.ok),
    status: String(isi && isi.status || ''),
    npsn: String(isi && isi.npsn || ''),
    alasan: String(isi && (isi.alasan || isi.kodeAlasan) || ''),
  };
  /* Yang AKTIF disinggahkan 60 detik; yang ditolak hanya 10 detik supaya
   * pencabutan terasa cepat. */
  cachePerangkat.set(kunciCache, { nilai: hasil, sampai: Date.now() + (hasil.ok ? 60000 : 10000) });
  if (cachePerangkat.size > 500) cachePerangkat = new Map();
  return hasil;
}

/* ---------- pintu ---------- */

async function pintuStatus(env, perangkat) {
  return json({ ok: true, status: perangkat.status, npsn: perangkat.npsn });
}

async function pintuDaftar(env) {
  const akses = await aksesGoogle(env);
  const folder = [];
  const berkas = [];
  const galat = [];

  for (const id of folderDariEnv(env)) {
    const meta = await driveJson(akses, 'files/' + encodeURIComponent(id) + '?fields=id,name&supportsAllDrives=true');
    if (meta.status !== 200) {
      galat.push(id + ': ' + ((meta.data.error && meta.data.error.message) || ('HTTP ' + meta.status)));
      continue;
    }
    const namaFolder = meta.data.name || id;
    folder.push({ id, nama: namaFolder });

    const q = encodeURIComponent("'" + id + "' in parents and trashed = false");
    const hasil = await driveJson(
      akses,
      'files?q=' + q + '&fields=files(id,name,size,mimeType,modifiedTime)' +
      '&pageSize=1000&orderBy=name&supportsAllDrives=true&includeItemsFromAllDrives=true',
    );
    if (hasil.status !== 200) {
      galat.push(namaFolder + ': ' + ((hasil.data.error && hasil.data.error.message) || ('HTTP ' + hasil.status)));
      continue;
    }
    for (const f of hasil.data.files || []) {
      if (f.mimeType === 'application/vnd.google-apps.folder') continue;
      const titik = String(f.name || '').lastIndexOf('.');
      const ext = titik >= 0 ? String(f.name).slice(titik).toLowerCase() : '';
      if (!EKSTENSI.has(ext)) continue;
      berkas.push({
        nama: 'drive:' + f.id,
        id: f.id,
        judul: String(f.name || '').replace(/\.[^.]+$/, ''),
        ukuran: Number(f.size || 0),
        diubah: f.modifiedTime ? Date.parse(f.modifiedTime) : 0,
        folder: namaFolder,
        folderId: id,
      });
    }
  }

  berkas.sort((a, b) => a.judul.localeCompare(b.judul, 'id', { sensitivity: 'base', numeric: true }));
  return json({ ok: true, folder, berkas: berkas.slice(0, MAKS_BERKAS), galat: galat.join(' · ') });
}

/** Hanya berkas yang benar-benar berada di folder yang dikonfigurasi yang boleh
 *  dialirkan. Tanpa ini, id apa pun di Drive bisa dicoba lewat Worker. */
async function izinBerkas(env, akses, id) {
  if (!id || String(id).length > 200) return false;
  const cek = await driveJson(akses, 'files/' + encodeURIComponent(id) + '?fields=id,parents&supportsAllDrives=true');
  if (cek.status !== 200) return false;
  const induk = Array.isArray(cek.data.parents) ? cek.data.parents : [];
  return induk.some((p) => folderDariEnv(env).includes(p));
}

async function pintuAlirkan(env, request) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id') || '';
  const akses = await aksesGoogle(env);

  if (!(await izinBerkas(env, akses, id))) {
    return json({ ok: false, pesan: 'Berkas tidak berada di folder musik.' }, 404);
  }

  const kepala = { Authorization: 'Bearer ' + akses };
  const rentang = request.headers.get('Range');
  if (rentang) kepala.Range = rentang;

  const upstream = await fetch(
    'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id) + '?alt=media&supportsAllDrives=true',
    { headers: kepala },
  );

  if (upstream.status !== 200 && upstream.status !== 206) {
    return json({ ok: false, pesan: 'Drive menolak berkas ini (HTTP ' + upstream.status + ').' }, 502);
  }

  /* Badan diteruskan sebagai aliran, tidak ditampung utuh — memori Worker hanya
   * 128 MB dan satu lagu bisa 15 MB. */
  const balasan = new Headers();
  balasan.set('Content-Type', upstream.headers.get('Content-Type') || 'audio/mpeg');
  balasan.set('Accept-Ranges', 'bytes');
  balasan.set('Cache-Control', 'no-store');
  const panjang = upstream.headers.get('Content-Length');
  if (panjang) balasan.set('Content-Length', panjang);
  const isiRentang = upstream.headers.get('Content-Range');
  if (isiRentang) balasan.set('Content-Range', isiRentang);

  return new Response(upstream.body, { status: upstream.status, headers: balasan });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== 'GET') return json({ ok: false, pesan: 'Gunakan GET.' }, 405);

    try {
      const token = tokenDariPermintaan(request);
      if (!token) return json({ ok: false, pesan: 'Token perangkat kosong.' }, 401);

      const perangkat = await cekPerangkat(env, token);
      if (!perangkat.ok) {
        return json({ ok: false, pesan: perangkat.alasan || 'Perangkat belum aktif.', status: perangkat.status }, 403);
      }

      if (url.pathname === '/status') return await pintuStatus(env, perangkat);
      if (url.pathname === '/daftar') return await pintuDaftar(env);
      if (url.pathname === '/alirkan') return await pintuAlirkan(env, request);

      return json({ ok: false, pesan: 'Pintu tidak dikenal.' }, 404);
    } catch (e) {
      return json({ ok: false, pesan: 'Worker gagal: ' + (e && e.message ? e.message : 'tidak diketahui') }, 500);
    }
  },
};

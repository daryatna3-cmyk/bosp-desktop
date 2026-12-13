'use strict';

/*
 * catatan-rilis.js — ubah catatan rilis markdown sederhana menjadi teks terstruktur.
 *
 * Kenapa ada: catatan rilis disimpan sebagai markdown di docs/rilis/v<versi>.md dan
 * dikirim apa adanya ke aplikasi. Dulu teks itu ditempel mentah ke kotak dialog
 * bawaan Windows, sehingga pengguna melihat "# v3.0.20 — ..." dan "**tebal**" apa
 * adanya. Modul ini memisahkan judul, butir, dan paragraf supaya jendela pembaruan
 * bisa menampilkannya seperti daftar biasa.
 *
 * Yang didukung (sengaja terbatas, bukan parser markdown penuh):
 *   # / ## / ###   judul
 *   - / * / •      butir daftar (baris lanjutan digabung ke butir sebelumnya)
 *   **tebal**      penanda dibuang (jendela memberi penekanan sendiri)
 *   `kode`         penanda dibuang
 *   baris kosong   pemisah paragraf
 */

function bersihkan(teks) {
  return String(teks == null ? '' : teks)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+$/, '');
}

/**
 * @param {string} teks markdown sederhana
 * @returns {{judul:string, bagian:{judul:string, butir:string[], paragraf:string[]}[],
 *            butir:string[], paragraf:string[], ringkas:string}}
 *   bagian = isi dikelompokkan per sub-judul (##), dipakai jendela pembaruan;
 *   butir/paragraf = versi datar dari semua bagian; ringkas = satu baris untuk
 *   notifikasi pendek / log.
 */
function rapikan(teks) {
  /* Tebal yang terlipat: "**kata ...\nkata**" tidak bisa dibersihkan per baris
   * (regex butir/paragraf bekerja satu baris), jadi penandanya dibuang lebih dulu
   * pada teks utuh. Sisa "**" tanpa pasangan juga dibuang — di catatan rilis tanda
   * itu hanya penekanan, dan jendela pembaruan memberi penekanan sendiri. */
  const utuh = String(teks == null ? '' : teks)
    .replace(/\r\n/g, '\n')
    .replace(/\*\*([\s\S]+?)\*\*/g, '$1')
    .replace(/\*\*/g, '');
  const baris = utuh.split('\n');
  const judul = [];
  const bagian = [];
  /* Bagian pertama menampung apa pun yang muncul sebelum sub-judul pertama. */
  let sekarang = { judul: '', butir: [], paragraf: [] };
  bagian.push(sekarang);
  let sedangButir = false;

  for (const mentah of baris) {
    const b = mentah.trim();
    if (!b) { sedangButir = false; continue; }

    const cocokJudul = /^#{1,6}\s*(.+)$/.exec(b);
    if (cocokJudul) {
      const namaBagian = bersihkan(cocokJudul[1]);
      sedangButir = false;
      /* Heading pertama = judul versi; sisanya = sub-judul bagian. Dulu semuanya
       * ditumpuk jadi judul, sehingga sub-judul hilang dari isi. */
      if (!judul.length) { judul.push(namaBagian); continue; }
      sekarang = { judul: namaBagian, butir: [], paragraf: [] };
      bagian.push(sekarang);
      continue;
    }

    const cocokButir = /^[-*•]\s+(.+)$/.exec(b);
    if (cocokButir) { sekarang.butir.push(bersihkan(cocokButir[1])); sedangButir = true; continue; }

    /* Baris lanjutan butir (markdown dilipat): gabungkan ke butir terakhir. */
    if (sedangButir && sekarang.butir.length) {
      sekarang.butir[sekarang.butir.length - 1] = (sekarang.butir[sekarang.butir.length - 1] + ' ' + bersihkan(b)).replace(/\s+/g, ' ').trim();
      continue;
    }
    sekarang.paragraf.push(bersihkan(b));
  }

  /* Bagian tanpa isi dibuang: sub-judul yang menggantung tanpa butir/paragraf hanya
   * memakan ruang di jendela pembaruan. */
  const bagianRapi = bagian.filter(x => x.butir.length || x.paragraf.length);

  return {
    /* HANYA heading pertama yang jadi judul.
     *
     * Dulu seluruh heading digabung dengan ' — ', sehingga catatan rilis yang
     * memakai sub-bagian (## Persetujuan perangkat, ## Musik, …) menghasilkan judul
     * 113–154 karakter di jendela pembaruan: "v3.1.2 — … — Persetujuan perangkat —
     * Musik dan aktivasi — Catatan". Judul itu dipakai sebagai teks <h3> di
     * public/app.js:2820, jadi panjangnya langsung terlihat pengguna.
     * Sub-judul bagian tidak perlu ikut jadi judul; isinya tetap terbaca lewat butir. */
    judul: judul[0] || '',
    bagian: bagianRapi,
    /* Datar (semua bagian digabung) — dipertahankan supaya pemanggil lama dan
     * notifikasi pendek tidak perlu tahu soal bagian. */
    butir: bagianRapi.flatMap(x => x.butir),
    paragraf: bagianRapi.flatMap(x => x.paragraf),
    ringkas: (judul[0] || bagianRapi.flatMap(x => x.butir)[0] || bagianRapi.flatMap(x => x.paragraf)[0] || '').slice(0, 200)
  };
}

module.exports = { rapikan };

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
 * @returns {{judul:string, butir:string[], paragraf:string[], ringkas:string}}
 *   ringkas = satu baris untuk notifikasi pendek / log.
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
  const butir = [];
  const paragraf = [];
  let sedangButir = false;

  for (const mentah of baris) {
    const b = mentah.trim();
    if (!b) { sedangButir = false; continue; }

    const cocokJudul = /^#{1,6}\s*(.+)$/.exec(b);
    if (cocokJudul) { judul.push(bersihkan(cocokJudul[1])); sedangButir = false; continue; }

    const cocokButir = /^[-*•]\s+(.+)$/.exec(b);
    if (cocokButir) { butir.push(bersihkan(cocokButir[1])); sedangButir = true; continue; }

    /* Baris lanjutan butir (markdown dilipat): gabungkan ke butir terakhir. */
    if (sedangButir && butir.length) {
      butir[butir.length - 1] = (butir[butir.length - 1] + ' ' + bersihkan(b)).replace(/\s+/g, ' ').trim();
      continue;
    }
    paragraf.push(bersihkan(b));
  }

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
    butir,
    paragraf,
    ringkas: (judul[0] || butir[0] || paragraf[0] || '').slice(0, 200)
  };
}

module.exports = { rapikan };

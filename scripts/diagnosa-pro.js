'use strict';

/*
 * DIAGNOSA PAKET PRO — READ-ONLY. TIDAK mengaktifkan apa pun, TIDAK mengubah baris apa pun.
 *
 * Dibuat 2026-09-22 setelah uji sandbox pemilik (SDN Sidamekar): pembayaran dikatakan
 * berhasil, tetapi akun tetap FREE dan masih bisa membayar lagi. Skrip ini menjawab
 * pertanyaan "sebenarnya apa yang terjadi" dari tiga sisi sekaligus:
 *
 *   1. Apakah kunci Midtrans benar-benar terpasang di server ini (dan mode sandbox/produksi)?
 *   2. Apa isi tabel pro_orders untuk sekolah itu — pesanannya tercatat PENDING atau PAID?
 *   3. Apa kata Midtrans SENDIRI tentang pesanan itu (transaction_status aslinya)?
 *
 * Selisih antara (2) dan (3) itulah buktinya: PENDING di sisi kita + settlement di sisi
 * Midtrans = notifikasi webhook tidak pernah sampai.
 *
 * Cara pakai (di server):
 *   cd /srv/bosp && sudo -n node scripts/diagnosa-pro.js
 *   cd /srv/bosp && sudo -n node scripts/diagnosa-pro.js "SIDAMEKAR"
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const supabase = require('../lib/supabase.js');
const midtrans = require('../lib/midtrans.js');

function samarkan(nilai) {
  const t = String(nilai || '');
  if (!t) return '(KOSONG)';
  if (t.length <= 10) return t.slice(0, 3) + '***';
  return t.slice(0, 8) + '***' + t.slice(-3) + ' (' + t.length + ' huruf)';
}

function tanggal(nilai) {
  if (!nilai) return '-';
  const d = new Date(nilai);
  return isNaN(d.getTime()) ? String(nilai) : d.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
}

async function main() {
  const kataKunci = String(process.argv[2] || 'SIDAMEKAR').trim();
  const c = midtrans.config();

  console.log('════════ 1. KUNCI MIDTRANS DI SERVER INI ════════');
  console.log('  mode         : ' + c.mode + (c.mode === 'sandbox' ? '  (uji coba)' : '  (UANG SUNGGUHAN)'));
  console.log('  merchant id  : ' + (c.merchantId ? samarkan(c.merchantId) : '(kosong)'));
  console.log('  client key   : ' + samarkan(c.clientKey));
  console.log('  server key   : ' + samarkan(c.serverKey));
  console.log('  siap dipakai : ' + (midtrans.configured() ? 'YA' : 'TIDAK — tanpa server+client key, tombol bayar tidak akan jalan'));
  console.log('  alamat Snap  : ' + midtrans.snapApiUrl());
  console.log('  alamat API   : ' + midtrans.apiBaseUrl() + '  (untuk menanyakan status)');

  console.log('');
  console.log('════════ 2. PESANAN PAKET PRO UNTUK "' + kataKunci + '" ════════');
  let sekolah = [];
  try {
    sekolah = await supabase.request('schools', {
      select: 'id,npsn,nama_sekolah',
      nama_sekolah: 'ilike.*' + kataKunci + '*',
      order: 'nama_sekolah.asc',
      limit: '10'
    });
  } catch (error) {
    console.error('  GAGAL membaca tabel schools: ' + ((error && error.message) || error));
    return;
  }
  if (!Array.isArray(sekolah) || !sekolah.length) {
    console.log('  Tidak ada sekolah yang namanya memuat "' + kataKunci + '".');
    return;
  }

  for (const s of sekolah) {
    console.log('');
    console.log('  ▸ ' + s.nama_sekolah + '  (NPSN ' + s.npsn + ', id ' + s.id + ')');

    const akun = await supabase.getSchoolUserBySchoolId(s.id).catch(() => null);
    if (!akun) {
      console.log('    akun pengguna : TIDAK ADA — belum terhubung ke basis data');
    } else {
      let barisAkun = null;
      try {
        barisAkun = (await supabase.request('users', {
          select: 'id,subscription_plan,pro_until,active',
          id: 'eq.' + akun.id,
          limit: '1'
        }))[0] || null;
      } catch (_) { barisAkun = null; }
      console.log('    akun pengguna : id ' + akun.id);
      console.log('    subscription  : ' + ((barisAkun && barisAkun.subscription_plan) || '(kosong)'));
      console.log('    pro_until     : ' + tanggal(barisAkun && barisAkun.pro_until));
      const sampai = barisAkun && barisAkun.pro_until ? new Date(barisAkun.pro_until) : null;
      console.log('    status PRO    : ' + (sampai && sampai.getTime() > Date.now() ? 'AKTIF' : 'tidak aktif (FREE)'));
    }

    let pesanan = [];
    try {
      pesanan = await supabase.request('pro_orders', {
        select: '*',
        school_id: 'eq.' + s.id,
        order: 'created_at.desc',
        limit: '10'
      });
    } catch (error) {
      console.log('    GAGAL membaca pro_orders: ' + ((error && error.message) || error));
      continue;
    }
    if (!Array.isArray(pesanan) || !pesanan.length) {
      console.log('    pesanan       : BELUM ADA — pembayaran apa pun tidak pernah tercatat di sini.');
      continue;
    }
    console.log('    pesanan       : ' + pesanan.length + ' baris');
    for (const p of pesanan) {
      console.log('      · ' + p.order_id);
      console.log('        status kita : ' + p.status + '   tagihan Rp' + p.amount_gross
        + (p.payment_type ? '   metode ' + p.payment_type : ''));
      console.log('        dibuat      : ' + tanggal(p.created_at) + '   dibayar: ' + tanggal(p.paid_at));
      console.log('        pro_until   : ' + tanggal(p.pro_until_after)
        + (p.pro_until_after ? '  (sudah pernah diaktifkan)' : '  (BELUM PERNAH diaktifkan)'));
      console.log('        transaction : ' + (p.midtrans_transaction_id || '-'));
      console.log('        tanda tangan notifikasi terverifikasi: ' + (p.signature_verified ? 'YA' : 'TIDAK — notifikasi webhook tidak pernah sampai'));
    }

    // ── Sisi Midtrans: apa kata Midtrans sendiri tentang pesanan terbaru.
    const terbaru = pesanan[0];
    console.log('');
    console.log('    ── KATA MIDTRANS TENTANG PESANAN TERBARU (' + terbaru.order_id + ') ──');
    if (!midtrans.configured()) {
      console.log('    (dilewati: kunci Midtrans belum lengkap)');
      continue;
    }
    try {
      const mid = await midtrans.ambilStatus(terbaru.order_id);
      console.log('    transaction_status : ' + mid.transaction_status);
      console.log('    fraud_status       : ' + (mid.fraud_status || '-'));
      console.log('    gross_amount       : Rp' + mid.gross_amount + (Number(mid.gross_amount) === Number(terbaru.amount_gross) ? '   (cocok dengan tagihan kita)' : '   ⚠ TIDAK cocok dengan tagihan kita Rp' + terbaru.amount_gross));
      console.log('    payment_type       : ' + (mid.payment_type || '-'));
      console.log('    transaction_id     : ' + (mid.transaction_id || '-'));
      const terjemah = midtrans.klasifikasi(mid.transaction_status, mid.fraud_status);
      console.log('    → menurut aturan kita: ' + terjemah);
      console.log('');
      if (terjemah === 'PAID' && !terbaru.pro_until_after) {
        console.log('    ⚠ SELISIH YANG DICARI: Midtrans sudah LUNAS, tetapi pesanan di sisi kita masih');
        console.log('      ' + terbaru.status + ' dan paket BELUM diaktifkan. Artinya notifikasi webhook tidak');
        console.log('      pernah sampai. Paket BISA diaktifkan tanpa menunggu webhook: buka menu akun →');
        console.log('      Upgrade to Pro → tombol "Cek status pembayaran" (memakai rute /api/pro/sinkron).');
      } else if (terjemah === 'PAID' && terbaru.pro_until_after) {
        console.log('    Sehat: Midtrans lunas dan paket sudah pernah diaktifkan pada ' + tanggal(terbaru.pro_until_after) + '.');
      } else if (terjemah === 'PENDING') {
        console.log('    Pembayaran memang belum masuk di Midtrans (masih menunggu). Tidak ada yang salah.');
      } else {
        console.log('    Status Midtrans: ' + mid.transaction_status + ' → ' + terjemah + '. Tidak ada pembayaran yang perlu diaktifkan.');
      }
    } catch (error) {
      const pesan = (error && error.message) || String(error);
      console.log('    GAGAL menanyakan status ke Midtrans: ' + pesan);
      if (/HTTP 404/.test(pesan)) {
        console.log('    Catatan: 404 = Midtrans tidak mengenal nomor pesanan ini. Biasanya karena kunci');
        console.log('    sandbox/produksi tertukar: pesanan dibuat dengan kunci satu mode, ditanyakan ke mode lain.');
      }
    }
  }

  console.log('');
  console.log('SELESAI — tidak ada data yang diubah oleh skrip ini.');
}

main().catch((error) => {
  console.error('GAGAL: ' + ((error && error.message) || error));
  process.exit(1);
});

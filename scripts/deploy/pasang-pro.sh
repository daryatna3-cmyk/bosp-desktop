#!/bin/bash
# Memasang PAKET PRO (langkah 2, 3, paritas, dan PENYELARASAN STATUS) ke produksi.
# Dijalankan pemilik: sudo -n bash /home/daryatna/deploy-pro/pasang-pro.sh
#
# PELAJARAN 2026-09-22 (kejadian nyata, dua kali):
#   1. lib/supabase.js pernah TIDAK ikut terpasang padahal ikut diubah -> rute /api/pro/info
#      menjawab 500 dan halaman terjebak "Memuat harga ...".
#   2. Setelah itu ditemukan lagi: pembayaran sudah lunas di Midtrans tetapi paket tidak
#      pernah aktif karena notifikasi webhook tidak sampai.
# Karena itu skrip ini SEKARANG:
#   - memasang SELURUH berkas dari SATU daftar tetap (tidak ada yang bisa tertinggal), dan
#   - memeriksa PUNGSI YANG DIPAKAI setelah pemasangan, bukan hanya menjawab HTTP 200.
set -u
SRC=/home/daryatna/deploy-pro
APP=/srv/bosp
STAMP=$(date +%Y%m%d-%H%M%S)
BAK=/home/daryatna/simpan-lama

echo "=== [1/8] berkas yang akan dipasang ==="
ls -l "$SRC"
mkdir -p "$BAK"

echo "=== [2/8] salinan jalan pulang ==="
for f in server.js lib/supabase.js lib/pro-orders.js lib/midtrans.js lib/pro-pricing.js public/app.js scripts/diagnosa-pro.js scripts/test-midtrans-contract.js; do
  if [ -f "$APP/$f" ]; then
    cp -a "$APP/$f" "$BAK/$(echo $f | tr / -).sebelum-pro-$STAMP"
  fi
done
ls -l "$BAK" | grep "sebelum-pro-$STAMP" || echo "(belum ada berkas lama)"

echo "=== [3/8] memasang lib/ (LEBIH DULU, sebelum server.js) ==="
install -o bosp -g bosp -m 644 "$SRC/supabase.js"    "$APP/lib/supabase.js"
install -o bosp -g bosp -m 644 "$SRC/pro-pricing.js" "$APP/lib/pro-pricing.js"
install -o bosp -g bosp -m 644 "$SRC/midtrans.js"    "$APP/lib/midtrans.js"
install -o bosp -g bosp -m 644 "$SRC/pro-orders.js"  "$APP/lib/pro-orders.js"
ls -l "$APP/lib/supabase.js" "$APP/lib/pro-pricing.js" "$APP/lib/midtrans.js" "$APP/lib/pro-orders.js"

echo "=== [4/8] memasang server.js + public/app.js + skrip diagnosa ==="
install -o bosp -g bosp -m 644 "$SRC/server.js" "$APP/server.js"
install -o bosp -g bosp -m 644 "$SRC/app.js"    "$APP/public/app.js"
mkdir -p "$APP/scripts"
install -o bosp -g bosp -m 644 "$SRC/diagnosa-pro.js" "$APP/scripts/diagnosa-pro.js"
install -o bosp -g bosp -m 644 "$SRC/test-midtrans-contract.js" "$APP/scripts/test-midtrans-contract.js"
ls -l "$APP/server.js" "$APP/public/app.js" "$APP/scripts/diagnosa-pro.js" "$APP/scripts/test-midtrans-contract.js"
echo "-- hash sumber vs terpasang (harus sama berpasangan) --"
sha256sum "$SRC/server.js" "$APP/server.js" "$SRC/supabase.js" "$APP/lib/supabase.js" \
          "$SRC/app.js" "$APP/public/app.js" "$SRC/midtrans.js" "$APP/lib/midtrans.js" \
          "$SRC/pro-orders.js" "$APP/lib/pro-orders.js" "$SRC/pro-pricing.js" "$APP/lib/pro-pricing.js"

echo "=== [5/8] menjalankan ulang layanan ==="
systemctl restart bosp
sleep 3
echo -n "bosp aktif : "; systemctl is-active bosp
systemctl status bosp --no-pager --lines=4 || true

echo "=== [6/8] PEMERIKSAAN YANG DULU TERLEWAT (pungsi yang dipakai, bukan cuma HTTP 200) ==="
cd "$APP" || exit 1
node -e "const s=require('./lib/supabase.js'); console.log('  lib/supabase.js mengekspor request :', typeof s.request); console.log('  lib/pro-orders.js termuat          :', typeof require('./lib/pro-orders.js').statusUntukSesi); const m=require('./lib/midtrans.js'); console.log('  jumlah metode bayar                :', m.daftarMetode().length, '->', m.daftarMetode().map(x=>x.kode).join(', ')); console.log('  tanya status ke Midtrans tersedia  :', typeof m.ambilStatus, '(' + m.apiBaseUrl() + ')'); const p=require('./lib/pro-pricing.js'); console.log('  tagihan (dpp+pajak)                :', p.jumlahDibayar());"
echo "-- uji kontrak Midtrans (harus LULUS) --"
cd "$APP" && node scripts/test-midtrans-contract.js | tail -2

echo "=== [7/8] rute & healthz ==="
echo -n "healthz                            : "; curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/healthz
echo -n "panduan.html                       : "; curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/panduan.html
echo -n "rute info tanpa sesi (harus 401)   : "; curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/api/pro/info
echo -n "rute sinkron tanpa sesi (harus 401): "; curl -s -o /dev/null -w "%{http_code}\n" -X POST http://127.0.0.1:3000/api/pro/sinkron
echo -n "rute pesanan tanpa sesi (harus 401): "; curl -s -o /dev/null -w "%{http_code}\n" -X POST http://127.0.0.1:3000/api/pro/order
echo "-- rute baru benar-benar terpasang di server.js --"
echo -n "  app.post('/api/pro/sinkron'   : "; grep -c "app.post('/api/pro/sinkron'" "$APP/server.js"
echo -n "  'terakhir' ikut dikirim       : "; grep -c "^      terakhir$" "$APP/server.js"
echo -n "  lencana PRO di app.js         : "; grep -c "proTerapkanMenuAkun" "$APP/public/app.js"
echo -n "  penyelarasan dipakai halaman  : "; grep -c "api/pro/sinkron" "$APP/public/app.js"

echo "=== [8/8] kunci Midtrans ==="
echo -n "jumlah baris MIDTRANS_ di .env     : "; sudo -n grep -c '^MIDTRANS_' /srv/bosp/.env 2>/dev/null || echo 0
echo -n "MIDTRANS_MODE                      : "; sudo -n grep '^MIDTRANS_MODE' /srv/bosp/.env 2>/dev/null || echo "(tidak ada -> bawaan sandbox)"
echo "  metode yang ditawarkan aplikasi   : qris, gopay, bni_va, bri_va, permata_va, echannel, other_va"
echo "  (HARUS SAMA dengan metode yang aktif di dasbor Midtrans — kalau tidak, Snap MENOLAK)"

echo
echo "SELESAI."
echo
echo "── LANGKAH PEMILIK BERIKUTNYA ──────────────────────────────────────────"
echo "1. Periksa nasib pembayaran yang SUDAH terjadi (tidak mengubah apa pun):"
echo "     cd /srv/bosp && sudo -n node scripts/diagnosa-pro.js \"SIDAMEKAR\""
echo "2. URL notifikasi (agar pembayaran lewat ATM/m-Banking yang selesai di luar halaman"
echo "   kita tetap masuk sendiri). Sandbox SUDAH beres; yang PRODUKSI terpisah:"
echo "     Payment Notification URL  -> https://kertas-kerja.my.id/api/midtrans/notification"
echo "     Finish Redirect URL       -> BIARKAN KOSONG; aplikasi sudah mengirimnya sendiri"
echo "                                  (server.js mengirim finishUrl = BASE_URL + '/')"
echo "3. Buka menu akun -> Paket PRO -> tombol \"Cek status pembayaran\"."
echo
echo "── PINDAH KE PRODUKSI (setelah metode di dasbor produksi AKTIF) ────────"
echo "  Metode saat ini masih \"sedang diproses\" — tunggu sampai berstatus aktif."
echo "  Setelah itu jalankan skrip yang mengurus .env + verifikasi:"
echo "     sudo -n bash /home/daryatna/deploy-pro/pindah-produksi.sh"
echo "  Dan untuk kembali ke sandbox kapan saja:"
echo "     sudo -n bash /home/daryatna/deploy-pro/kembali-ke-sandbox.sh"
echo
echo "Kalau ada yang salah, jalan pulang ="
echo "  sudo -n cp -a $BAK/server.js.sebelum-pro-$STAMP $APP/server.js && sudo -n cp -a $BAK/lib-supabase.js.sebelum-pro-$STAMP $APP/lib/supabase.js && sudo -n cp -a $BAK/lib-midtrans.js.sebelum-pro-$STAMP $APP/lib/midtrans.js && sudo -n cp -a $BAK/public-app.js.sebelum-pro-$STAMP $APP/public/app.js && sudo -n systemctl restart bosp"

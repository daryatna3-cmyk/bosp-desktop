#!/bin/bash
# ============================================================================
#  PINDAH MIDTRANS DARI SANDBOX KE PRODUKSI  (untuk pemilik)
# ----------------------------------------------------------------------------
#  Jalankan:  sudo -n bash /home/daryatna/deploy-pro/pindah-produksi.sh
#
#  Skrip ini mengerjakan sendiri hal yang biasanya bikin bingung:
#    1. menampilkan keadaan sekarang (nilai DISAMARKAN — kunci tidak pernah dicetak penuh)
#    2. meminta 3 nilai produksi; yang rahasia diketik TANPA terlihat di layar
#    3. MENOLAK kalau yang ditempel ternyata kunci sandbox (awalan "SB-")
#    4. mencadangkan .env lebih dulu (bisa dikembalikan lewat kembali-ke-sandbox.sh)
#    5. menulis .env memakai pemilik & izin yang SAMA seperti sebelumnya (600 bosp:bosp)
#       — nilainya lewat variabel lingkungan, TIDAK pernah muncul di daftar proses
#    6. memuat ulang layanan, lalu MEMVERIFIKASI memakai lib yang sama dengan aplikasi
#
#  Dua hal yang harus sudah beres SEBELUM menjalankan ini:
#    a. Metode pembayaran di dasbor PRODUKSI sudah AKTIF (masih "diproses" = belum).
#       Kalau belum, Snap akan MENOLAK transaksi dengan enabled_payments yang kita pilih.
#    b. Notification URL produksi sudah diisi:
#       https://kertas-kerja.my.id/api/midtrans/notification
#
#  Cara kembali ke sandbox:  sudo -n bash /home/daryatna/deploy-pro/kembali-ke-sandbox.sh
# ============================================================================
set -u

ENVFILE=/srv/bosp/.env
APP=/srv/bosp
BAKDIR=/srv/bosp/.env-cadangan

if [ "$(id -u)" -ne 0 ]; then
  echo "GAGAL: jalankan dengan sudo."; exit 1
fi
[ -f "$ENVFILE" ] || { echo "GAGAL: $ENVFILE tidak ada."; exit 1; }

echo "=============================================================="
echo "  PINDAH MIDTRANS: SANDBOX  ->  PRODUKSI (uang sungguhan)"
echo "=============================================================="
echo
echo "Keadaan sekarang:"
cd "$APP" && DOTENV_CONFIG_PATH="$ENVFILE" node -r dotenv/config -e '
const m = require("./lib/midtrans.js");
const c = m.config();
const msk = s => { const t = String(s || ""); return t ? t.slice(0, 10) + "*** (" + t.length + " huruf)" : "(kosong)"; };
console.log("  mode        :", c.mode);
console.log("  merchant id :", msk(c.merchantId));
console.log("  client key  :", msk(c.clientKey));
console.log("  server key  :", msk(c.serverKey));
console.log("  alamat Snap :", m.snapApiUrl());
console.log("  alamat API  :", m.apiBaseUrl());
'
echo
echo "Tempel nilai PRODUKSI dari dasbor Midtrans."
echo "(merkantil & kunci rahasia tidak akan terlihat saat diketik)"
read -rp  "  MIDTRANS_MERCHANT_ID : " MID
read -rsp "  MIDTRANS_CLIENT_KEY  : " CK; echo
read -rsp "  MIDTRANS_SERVER_KEY  : " SK; echo
echo

case "$CK" in SB-*) echo "GAGAL: client key itu kunci SANDBOX (awalan SB-). Ambil dari menu PRODUKSI."; exit 1;; esac
case "$SK" in SB-*) echo "GAGAL: server key itu kunci SANDBOX (awalan SB-). Ambil dari menu PRODUKSI."; exit 1;; esac
if [ -z "$MID" ] || [ -z "$CK" ] || [ -z "$SK" ]; then
  echo "GAGAL: ada isian yang kosong. Tidak ada yang diubah."; exit 1
fi

echo "Yang akan dipasang:"
echo "  MIDTRANS_MODE        = production"
echo "  MIDTRANS_MERCHANT_ID = $MID"
echo "  MIDTRANS_CLIENT_KEY  = ${CK:0:10}***"
echo "  MIDTRANS_SERVER_KEY  = ${SK:0:10}***"
echo
read -rp "Tulis PRODUKSI (huruf besar) untuk lanjut: " Y
[ "$Y" = "PRODUKSI" ] || { echo "Dibatalkan. Tidak ada yang diubah."; exit 1; }

mkdir -p "$BAKDIR"
BAK="$BAKDIR/env-$(date +%Y%m%d-%H%M%S)"
cp -p "$ENVFILE" "$BAK"
echo
echo "Cadangan .env dibuat : $BAK"

export BOSP_MODE=production BOSP_MID="$MID" BOSP_CK="$CK" BOSP_SK="$SK"
OWN=$(stat -c '%U:%G' "$ENVFILE")
MOD=$(stat -c '%a' "$ENVFILE")

awk '
BEGIN {
  n = split("MIDTRANS_MODE MIDTRANS_MERCHANT_ID MIDTRANS_CLIENT_KEY MIDTRANS_SERVER_KEY", k, " ");
  v["MIDTRANS_MODE"]        = ENVIRON["BOSP_MODE"];
  v["MIDTRANS_MERCHANT_ID"] = ENVIRON["BOSP_MID"];
  v["MIDTRANS_CLIENT_KEY"]  = ENVIRON["BOSP_CK"];
  v["MIDTRANS_SERVER_KEY"]  = ENVIRON["BOSP_SK"];
}
{
  line = $0; key = line; sub(/[ \t]*=.*/, "", key); gsub(/^[ \t]+|[ \t]+$/, "", key);
  if (key == "MIDTRANS_MODE" || key == "MIDTRANS_MERCHANT_ID" || key == "MIDTRANS_CLIENT_KEY" || key == "MIDTRANS_SERVER_KEY") {
    if (key in done) next;
    if (key == "MIDTRANS_MODE") print "# --- Midtrans (pembayaran PRO) — MODE PRODUKSI (uang sungguhan) ---";
    print key "=" v[key];
    done[key] = 1;
    next;
  }
  if (line ~ /Midtrans.*MODE UJI/ || line ~ /Midtrans.*SANDBOX/) next;
  print line;
}
END { for (i = 1; i <= n; i++) if (!(k[i] in done)) print k[i] "=" v[k[i]]; }
' "$ENVFILE" > "$BAKDIR/.env-baru"

install -o "${OWN%:*}" -g "${OWN#*:}" -m "$MOD" "$BAKDIR/.env-baru" "$ENVFILE"
rm -f "$BAKDIR/.env-baru"
echo "Berkas .env diperbarui (pemilik $OWN, izin $MOD)."

echo
echo "Memuat ulang layanan bosp ..."
systemctl restart bosp
sleep 3
echo "Status layanan       : $(systemctl is-active bosp)"

echo
echo "================= VERIFIKASI (memakai lib aplikasi) ================="
cd "$APP" && DOTENV_CONFIG_PATH="$ENVFILE" node -r dotenv/config -e '
const m = require("./lib/midtrans.js");
const c = m.config();
const msk = s => { const t = String(s || ""); return t ? t.slice(0, 10) + "*** (" + t.length + " huruf)" : "(kosong)"; };
console.log("  mode            :", c.mode);
console.log("  merchant id     :", msk(c.merchantId));
console.log("  client key      :", msk(c.clientKey));
console.log("  server key      :", msk(c.serverKey));
console.log("  alamat Snap     :", m.snapApiUrl());
console.log("  alamat API      :", m.apiBaseUrl());
console.log("  jumlah metode   :", m.daftarMetode().length, "->", m.daftarMetode().map(x => x.kode).join(", "));
const lulus = c.mode === "production" && m.configured()
  && m.snapApiUrl().indexOf("sandbox") < 0 && m.apiBaseUrl().indexOf("sandbox") < 0;
console.log("");
console.log(lulus
  ? "HASIL: LULUS — mode produksi, kunci terpasang, alamat sudah TIDAK sandbox."
  : "HASIL: GAGAL — periksa lagi nilai yang ditempel.");
process.exitCode = lulus ? 0 : 1;
'
echo "===================================================================="
echo
echo "Catatan: pembayaran SANDBOX yang lama tidak bisa ditanya lagi dari produksi"
echo "(nomor pesanannya milik sandbox). Mulai sekarang setiap pembayaran baru = uang sungguhan."
echo
echo "Kembali ke sandbox kapan saja:"
echo "  sudo -n bash /home/daryatna/deploy-pro/kembali-ke-sandbox.sh"

#!/bin/bash
# ============================================================================
#  PINDAH MIDTRANS DARI SANDBOX KE PRODUKSI  (untuk pemilik)
# ----------------------------------------------------------------------------
#  Jalankan:  sudo -n bash /home/daryatna/deploy-pro/pindah-produksi.sh
#
#  Skrip ini mengerjakan sendiri hal yang biasanya bikin bingung:
#    1. menampilkan keadaan sekarang (nilai DISAMARKAN — kunci tidak pernah dicetak penuh)
#    2. meminta 3 nilai produksi; yang rahasia diketik TANPA terlihat di layar
#    3. MEMERIKSA kunci ke Midtrans produksi lebih dulu (kunci sah dijawab 404, kunci sandbox
#       dijawab 401) — dan menolak kalau yang ditempel ternyata SAMA dengan yang sudah terpasang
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

if [ -z "$MID" ] || [ -z "$CK" ] || [ -z "$SK" ]; then
  echo "GAGAL: ada isian yang kosong. Tidak ada yang diubah."; exit 1
fi

# Catatan 2026-09-22: pemeriksaan "awalan SB-" DIBUANG karena terbukti TIDAK COCOK dengan akun
# pemilik — kunci SANDBOX-nya berformat "Mid-..." juga, sama seperti kunci produksi. Menolak
# berdasarkan awalan bisa menolak kunci produksi yang SAH. Karena itu dipakai dua pemeriksaan
# yang benar-benar menentukan di bawah ini.
if [ "${CK#SB-}" != "$CK" ] || [ "${SK#SB-}" != "$SK" ]; then
  echo "CATATAN: kunci yang ditempel berawalan \"SB-\" — biasanya itu kunci sandbox."
  echo "         Tetap dilanjutkan; pemeriksaan Midtrans di bawah yang menentukan."
  echo
fi

# (1) Kunci yang SAMA dengan yang sudah terpasang = tidak ada yang berubah.
SEKARANG=$(cd "$APP" && DOTENV_CONFIG_PATH="$ENVFILE" node -r dotenv/config -e 'process.stdout.write(require("./lib/midtrans.js").config().serverKey)')
if [ "$SK" = "$SEKARANG" ]; then
  echo "GAGAL: server key yang ditempel SAMA PERSIS dengan yang sudah terpasang."
  echo "       Berarti nilai PRODUKSI belum benar-benar diambil."
  echo "       Di dasbor: pilih environment \"Production\" di dropdown KIRI-ATAS, lalu"
  echo "       SETTINGS > ACCESS KEYS. Kunci tiap environment berbeda."
  exit 1
fi

# (2) Tanya Midtrans PRODUKSI: kunci ini diterima atau tidak? Ini bukti yang tidak bisa dibohongi
#     oleh bentuk tulisan kunci. Kunci sah → 404 (transaksi contoh tidak ada).
#     Kunci bukan milik produksi → 401/403. Kunci dikirim lewat variabel lingkungan supaya
#     TIDAK muncul di daftar proses.
echo "Memeriksa kunci ke Midtrans PRODUKSI (api.midtrans.com) ..."
PROBE=$(BOSP_SK="$SK" node -e '
const https = require("https");
const key = process.env.BOSP_SK || "";
const req = https.request({
  hostname: "api.midtrans.com",
  path: "/v2/BOSP-PROBE-TIDAK-ADA/status",
  method: "GET",
  headers: { Authorization: "Basic " + Buffer.from(key + ":").toString("base64"), Accept: "application/json" },
  timeout: 20000
}, res => { process.stdout.write(String(res.statusCode)); res.resume(); });
req.on("timeout", () => { req.destroy(); process.stdout.write("TIMEOUT"); });
req.on("error", e => process.stdout.write("GALAT:" + e.message));
req.end();
')
echo "  jawaban Midtrans produksi : HTTP $PROBE"
case "$PROBE" in
  404) echo "  -> kunci DITERIMA produksi (404 = transaksi contoh tidak ada, artinya kunci sah)." ;;
  401|403) echo "GAGAL: kunci ini DITOLAK Midtrans produksi (HTTP $PROBE) — kemungkinan masih kunci sandbox."
           echo "       Ambil ulang dari SETTINGS > ACCESS KEYS di environment PRODUCTION."
           exit 1 ;;
  *) echo "GAGAL: jawaban Midtrans tidak seperti yang diharapkan (HTTP $PROBE)."
     echo "       Tidak dilanjutkan supaya kunci yang salah tidak terpasang. Coba lagi sebentar lagi."
     exit 1 ;;
esac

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

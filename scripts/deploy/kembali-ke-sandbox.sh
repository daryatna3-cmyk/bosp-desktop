#!/bin/bash
# ============================================================================
#  KEMBALI DARI PRODUKSI KE SANDBOX  (untuk pemilik)
# ----------------------------------------------------------------------------
#  Jalankan:  sudo -n bash /home/daryatna/deploy-pro/kembali-ke-sandbox.sh
#
#  Memulihkan /srv/bosp/.env dari cadangan TERBARU yang dibuat pindah-produksi.sh
#  (folder /srv/bosp/.env-cadangan). Gunanya kalau setelah pindah produksi ada
#  yang perlu diuji lagi tanpa uang sungguhan.
# ============================================================================
set -u

ENVFILE=/srv/bosp/.env
BAKDIR=/srv/bosp/.env-cadangan

if [ "$(id -u)" -ne 0 ]; then
  echo "GAGAL: jalankan dengan sudo."; exit 1
fi

BAK=$(ls -1t "$BAKDIR"/env-* 2>/dev/null | head -1)
if [ -z "$BAK" ]; then
  echo "GAGAL: tidak ada cadangan di $BAKDIR — tidak ada yang bisa dipulihkan."
  exit 1
fi

echo "Cadangan terbaru : $BAK"
echo "Dibuat           : $(stat -c '%y' "$BAK")"
echo
echo "Isinya (nilai disamarkan):"
sed -E 's/=(.{0,10}).*/=\1***/' "$BAK" | grep -i 'midtrans' || true
echo
read -rp "Tulis SANDBOX (huruf besar) untuk memulihkan: " Y
[ "$Y" = "SANDBOX" ] || { echo "Dibatalkan. Tidak ada yang diubah."; exit 1; }

OWN=$(stat -c '%U:%G' "$ENVFILE")
MOD=$(stat -c '%a' "$ENVFILE")
install -o "${OWN%:*}" -g "${OWN#*:}" -m "$MOD" "$BAK" "$ENVFILE"
echo "Berkas .env dipulihkan (pemilik $OWN, izin $MOD)."

systemctl restart bosp
sleep 3
echo "Status layanan : $(systemctl is-active bosp)"
echo
cd /srv/bosp && DOTENV_CONFIG_PATH="$ENVFILE" node -r dotenv/config -e '
const m = require("./lib/midtrans.js");
const c = m.config();
console.log("  mode        :", c.mode);
console.log("  alamat Snap :", m.snapApiUrl());
console.log("  alamat API  :", m.apiBaseUrl());
console.log(m.mode() === "sandbox" ? "HASIL: kembali ke sandbox." : "HASIL: masih produksi — periksa cadangannya.");
'

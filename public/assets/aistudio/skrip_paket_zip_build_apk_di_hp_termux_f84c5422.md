#!/usr/bin/env bash
set -euo pipefail

# Skrip pembantu untuk mengemas berkas proyek SIPGAS menjadi file .zip
# dan memprosesnya menjadi APK di HP Android (via Termux) atau PC.

ZIP_NAME="sipgas-paket-hp.zip"
FILES_TO_ZIP=("sipgas.html" "capacitor.config.json" "build-apk.sh" "build-apk-hp.sh")

echo "=== SIPGAS - Pengemas Paket ZIP & Builder APK ==="

EXISTING_FILES=()
for f in "${FILES_TO_ZIP[@]}"; do
  if [ -f "$f" ]; then
    EXISTING_FILES+=("$f")
  fi
done

if [ "${#EXISTING_FILES[@]}" -eq 0 ]; then
  echo "Tidak ada berkas proyek di direktori ini. Pastikan sipgas.html dan capacitor.config.json sudah diunduh."
  exit 1
fi

if command -v zip >/dev/null 2>&1; then
  rm -f "$ZIP_NAME"
  zip -r "$ZIP_NAME" "${EXISTING_FILES[@]}"
  echo "Berhasil membuat paket ZIP: $(pwd)/$ZIP_NAME"
else
  echo "Perintah 'zip' belum terpasang. Jika memakai Termux, jalankan: pkg install zip -y"
fi

echo ""
echo "Cara membuat APK dari HP:"
echo "1. Ekstrak $ZIP_NAME di folder Download / Termux."
echo "2. Upload isi folder ke repositori GitHub dan jalankan workflow build APK Android (tanpa perlu Android Studio di HP), atau"
echo "3. Buka sipgas.html langsung di browser HP untuk dipakai sebagai aplikasi web (PWA / Add to Home Screen)."
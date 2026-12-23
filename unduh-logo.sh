#!/bin/sh
# Jalankan sekali di folder proyek (sejajar index.html): sh unduh-logo.sh
mkdir -p images/icons
D=https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons
ambil() {
  if curl -fsSL "$2" -o "images/icons/$1.svg"; then echo "OK    $1"; else echo "GAGAL $1"; fi
}
ambil termux "https://commons.wikimedia.org/wiki/Special:Redirect/file/Termux.svg"
ambil github "$D/github/github-original.svg"
ambil html5 "$D/html5/html5-original.svg"
ambil css3 "$D/css3/css3-original.svg"
ambil javascript "$D/javascript/javascript-original.svg"

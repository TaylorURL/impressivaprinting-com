#!/usr/bin/env bash
# Builds the WebP and AVIF copies of every site photo. The JPG originals are not committed.
# Needs cwebp (brew install webp) and macOS sips.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)/public"
here="$(cd "$(dirname "$0")" && pwd)"
# A folder of its own, so two runs at once never mix their half-made pictures.
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cd "$root"

# sips writes a clean-aperture crop into every AVIF and marks it essential, and a browser
# that doesn't support that must refuse the whole image. So it is stripped from every AVIF.
avif() {
  local scaled="$1" quality="$2" out="$3"
  sips -s format avif -s formatOptions "$quality" "$scaled" --out "$out" >/dev/null
  python3 "$here/AVIFClapService.py" "$out" >/dev/null
}

derive() {
  local src="$1" stem="${1%.*}" width
  for width in 400 800; do
    local scaled="$work/derive-$width.png"
    sips --resampleWidth "$width" "$src" --out "$scaled" >/dev/null
    cwebp -quiet -q 76 "$scaled" -o "${stem}-${width}.webp"
    avif "$scaled" 55 "${stem}-${width}.avif"
    rm -f "$scaled"
  done
}

shopt -s nullglob
for file in work/*.jpg services/*.jpg shop/*.jpg; do
  derive "$file"
done

# The wordmark gets a third width: the hero prints it full-width on a phone, and nothing
# between 560 and 1200 fits a 390-430 point screen.
for width in 560 800 1200; do
  scaled="$work/logo-$width.png"
  sips -Z "$width" logo.png --out "$scaled" >/dev/null
  cwebp -quiet -q 82 -alpha_q 90 "$scaled" -o "logo-${width}.webp"
  avif "$scaled" 60 "logo-${width}.avif"
  rm -f "$scaled"
done

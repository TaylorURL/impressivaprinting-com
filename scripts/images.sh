#!/usr/bin/env bash
# Builds the WebP and AVIF derivatives every photo on the site is offered in,
# at the widths the layouts ask for. Re-run after adding or replacing a
# photograph in public/work or public/categories.
#
# Needs cwebp (brew install webp); AVIF comes from macOS sips.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)/public"
here="$(cd "$(dirname "$0")" && pwd)"
cd "$root"

# sips writes a clean-aperture crop into every AVIF and marks it essential, and a browser
# that doesn't support that must refuse the whole image. So it is stripped from every AVIF.
avif() {
  local scaled="$1" quality="$2" out="$3"
  sips -s format avif -s formatOptions "$quality" "$scaled" --out "$out" >/dev/null
  python3 "$here/avif-drop-clap.py" "$out" >/dev/null
}

derive() {
  local src="$1" stem="${1%.*}" width
  for width in 400 800; do
    local scaled="/tmp/impressiva-derive-$width.png"
    sips -Z "$width" "$src" --out "$scaled" >/dev/null
    cwebp -quiet -q 76 "$scaled" -o "${stem}-${width}.webp"
    avif "$scaled" 55 "${stem}-${width}.avif"
    rm -f "$scaled"
  done
}

for file in work/*.jpg categories/*.jpg; do
  derive "$file"
done

# The wordmark carries a third width because the hero prints it the full width
# of a phone: between 560 and 1200 there is nothing a 390 to 430 point screen
# can use, so it takes the 1200 and throws most of it away.
for width in 560 800 1200; do
  scaled="/tmp/impressiva-logo-$width.png"
  sips -Z "$width" logo.png --out "$scaled" >/dev/null
  cwebp -quiet -q 82 -alpha_q 90 "$scaled" -o "logo-${width}.webp"
  avif "$scaled" 60 "logo-${width}.avif"
  rm -f "$scaled"
done

# The font files are checked in, not built. After adding a new one, run these cuts from
# src/styles/fonts to trim it again; they need fonttools with brotli.
#
# The fonts live under src, not public, so the build hashes their names. The host
# caches them for a year, so a fixed file needs a new name to reach anyone.
#
# Inter and Archivo are cut to weights 400-800, the only ones the design uses.
#
#   python3 -m fontTools.varLib.instancer inter-variable.woff2 wght=400:800 -o inter-variable.woff2
#   python3 -m fontTools.varLib.instancer archivo-variable.woff2 wght=400:800 -o archivo-variable.woff2
#
# Anton is only ever shown in capitals (.display), so the only characters cut are
# lowercase letters whose capitals are in the file. Everything else stays.
#
#   python3 -m fontTools.subset anton-400-normal.woff2 --output-file=anton-400-normal.woff2 \
#     --flavor=woff2 --layout-features='*' --unicodes="U+0000,U+000D,U+0020-0060,U+007B-007E,\
#     U+00A0-00DE,U+00F7,U+00FF,U+0152,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0300-0301,U+0303-0304,\
#     U+0308-0309,U+0323,U+0329,U+2009,U+200B,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,\
#     U+2032-2033,U+2039-203A,U+2044,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215"

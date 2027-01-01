# Impressiva Printing

Website and customer portal for a print shop. The public side is eleven service pages, a quote form anyone can send, and a filterable portfolio. Behind sign-in, customers start jobs, upload artwork, approve proofs and track orders; staff run the same orders, the quote requests and the portfolio from an admin dashboard.

## How it works

- There is no app server. The React app talks to Supabase directly, and row level security in Postgres decides who sees what: staff see everything, customers see their own accounts, orders, files and timeline.
- Order status moves are enforced by triggers on `orders`. A customer may only make their own moves (submit art, pull it back, cancel while waiting on art, approve or reject a proof); anything else raises "That status change is the shop's to make."
- A write to an order's status is compare-and-set against the status the caller last saw. Never change a status without that check, or a stale page overwrites what staff just did.
- Artwork and proofs are data URLs in `order_files`, capped at 4 MB in the app. List queries must skip `data_url`; only the order detail view loads it.
- Staff are whoever is listed in `admin_emails`; the signup trigger gives them the admin role.
- `admin_remove_customer` deletes a customer's auth account, profile, orders and files in one call, and never touches staff.
- A quote request is a row in `quotes` with its files in the private `quote-artwork` bucket. Visitors can only insert; staff read them at `/admin/quotes`. The public side writes with plain `fetch`, so the Supabase client library stays out of the storefront bundle.
- `supabase/functions/quote-notify` emails the shop about a new quote. It sends only when the function secrets `RESEND_API_KEY` and `QUOTE_FROM` are set. Its JWT check is off in `supabase/config.toml`, because visitors call it.
- Taps on phone and directions links go to `site_events` with the service page they came from; `/admin/quotes` counts them beside quotes. The same actions reach Google Analytics once `GA4_MEASUREMENT_ID` is set in `src/constants/tracking/TrackingConfig.js`.
- The portfolio is `PROJECTS` in `ProjectConstants.js` plus whatever staff upload at `/admin/portfolio` (`projects` table, public `portfolio` bucket). Uploads show first, and one per service can replace that service's main picture.
- The build writes one HTML file per public page (`scripts/PrerenderPagesService.js`), and the app takes that markup over in the browser. A public view must draw the same thing in Node as on its first browser render: read storage, the query string or the date only once `useHydrated()` is true.
- A new public page needs a line in `ViewConstants.js`, one in `SEOConstants.js` and one in `public/sitemap.xml`; the build stops when the sitemap and the pages differ. An address with no file answers 404, and `vercel.json` sends only `/portal/*` and `/admin/*` to the app.
- Service ids are URLs, quote records and photo names. Never change one.
- `scripts/CriticalCSSService.js` inlines each page's CSS, and `scripts/PaintFirstService.js` waits for the first frame before loading the bundle.
- The error reporter lives in `src/services/errors/ErrorReporterService.js`. The `inline-error-reporter` plugin in `vite.config.js` writes it into `index.html` as a plain inline script at build, so it runs before the bundle.

## Commands

```bash
npm install
npm run dev
npm run build
npm run lint
npm run format:check
npm test
```

Node 22 or newer. The Supabase URL and publishable key are built in (`src/constants/supabase/SupabaseConfig.js`). To use another project, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env`.

## Images and fonts

- Run `scripts/images.sh` after adding or replacing a photo. Put the original JPG in `public/work`, `public/services` or `public/shop`, and keep it out of the commit. It needs `cwebp` (`brew install webp`); AVIF comes from macOS `sips`.
- Font files in `src/styles/fonts` are checked in, not built. They sit under `src` so the build hashes their names: the host caches them for a year, so a changed file needs a new name.
- After adding a font, trim it again with fonttools (with brotli). Inter and Archivo keep weights 400-800 only. Anton is only shown in capitals, so cut only lowercase letters whose capitals are in the file:

```bash
python3 -m fontTools.varLib.instancer inter-variable.woff2 wght=400:800 -o inter-variable.woff2
python3 -m fontTools.varLib.instancer archivo-variable.woff2 wght=400:800 -o archivo-variable.woff2
python3 -m fontTools.subset anton-400-normal.woff2 --output-file=anton-400-normal.woff2 \
  --flavor=woff2 --layout-features='*' --unicodes="U+0000,U+000D,U+0020-0060,U+007B-007E,\
U+00A0-00DE,U+00F7,U+00FF,U+0152,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0300-0301,U+0303-0304,\
U+0308-0309,U+0323,U+0329,U+2009,U+200B,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,\
U+2032-2033,U+2039-203A,U+2044,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215"
```

# Impressiva Printing

Website and customer portal for a print shop. The public side is the catalog and a filterable portfolio. Behind sign-in, customers start jobs, upload artwork, approve proofs and track orders; staff run the same orders from an admin dashboard.

## How it works

- There is no app server. The React app talks to Supabase directly, and row level security in Postgres decides who sees what: staff see everything, customers see their own accounts, orders, files and timeline.
- Order status moves are enforced by triggers on `orders`. A customer may only make their own moves (submit art, pull it back, cancel while waiting on art, approve or reject a proof); anything else raises "That status change is the shop's to make."
- A write to an order's status is compare-and-set against the status the caller last saw. Never change a status without that check, or a stale page overwrites what staff just did.
- Artwork and proofs are data URLs in `order_files`, capped at 4 MB in the app. List queries must skip `data_url`; only the order detail view loads it.
- Staff are whoever is listed in `admin_emails`; the signup trigger gives them the admin role.
- `admin_remove_customer` deletes a customer's auth account, profile, orders and files in one call, and never touches staff.
- `scripts/critical-css.js` inlines the first screen's CSS, and `scripts/paint-first.js` waits for the first frame before loading the bundle.
- The error reporter lives in `src/services/errors/ErrorReporterService.js`. The `inline-error-reporter` plugin in `vite.config.js` writes it into `index.html` as a plain inline script at build, so it runs before the bundle.

## Commands

```bash
npm install
npm run dev
npm run build
npm test
```

Node 22 or newer. The Supabase URL and publishable key are built in (`src/constants/supabase/SupabaseConfig.js`). To use another project, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env`.

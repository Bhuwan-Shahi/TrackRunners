# Fishtail 100 Ultra — Runner Search Portal

Next.js + Supabase + Tailwind portal for race-day runner lookup and admin upload.

## Features (v1)

- Public search on `/` by first name, last name, or bib number
- Debounced live search (`300ms`) with partial case-insensitive matching
- Expandable runner cards with personal, race, payment, emergency, and notes sections
- Cancelled runner warning badge (`⚠ CANCELLED`) always visible
- Admin upload page on `/admin` with simple password gate
- `.xlsx` / `.csv` parsing in browser (SheetJS) and full dataset replacement in Supabase
- Data normalization for null/`NaN` values, gender lowercasing, and `user_indexes` parsing

## Tech stack

- Next.js (App Router, TypeScript)
- Tailwind CSS
- Supabase (PostgreSQL)
- SheetJS (`xlsx`)

## 1) Install

```bash
npm install
```

## 2) Environment variables

Copy `.env.example` to `.env.local` and fill values:

```bash
cp .env.example .env.local
```

Required keys:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_PASSWORD`

## 3) Database setup (Supabase SQL Editor)

Run SQL from `supabase/schema.sql`.

Notes:

- Upload endpoint replaces the entire `runners` table on each successful file upload.
- Trigram indexes (`pg_trgm`) are included for fast `ILIKE` searches.

## 4) Start development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Routes

- `/` public search UI
- `/admin` upload page
- `/api/search` server-side search endpoint
- `/api/upload` server-side upload/replace endpoint

## Upload file expectations

Each new upload deletes previously loaded runners and inserts the new file as the latest source of truth.

The admin upload validates required columns:

- `id`
- `first_name`
- `last_name`
- `bib`
- `category`
- `price_applied`

Any row without a valid `id` is skipped.

## Production notes

- Keep `SUPABASE_SERVICE_ROLE_KEY` server-only (never in client env vars).
- Set a strong `ADMIN_PASSWORD` in deployment environment.
- Deploy to Vercel/Netlify with env vars configured.

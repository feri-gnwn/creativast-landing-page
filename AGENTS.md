# Creativast

Portfolio dan CMS pribadi berbasis **Next.js 15 (App Router)**, **Supabase (Postgres, Auth, Storage)**, dan **Vercel**.

## Struktur Proyek

- `src/app/` — App Router routes, layout, global CSS, SEO (`robots.ts`, `sitemap.ts`, `not-found.tsx`), dan API Route Handlers (`src/app/api/**`)
- `src/components/` — Komponen publik (Server Components secara default + island `"use client"` minimal)
- `src/components/dashboard/` — Workspace CMS pemilik (`/dashboard`)
- `src/lib/` — Tipe & default konten (`content.ts`), akses database server-side dengan `unstable_cache` (`content-server.ts`), klien API browser (`api-client.ts`), dan helper Supabase SSR/admin (`src/lib/supabase/`)
- `src/middleware.ts` — Refresh sesi Supabase Auth khusus pada `/dashboard/*` dan `/api/admin/*`
- `supabase/migrations/001_initial_schema.sql` — Skema tabel ternormalisasi, RLS, RPC analitik atomik, storage bucket, dan seed data
- `public/assets/` — 6 aset SVG aktif (logo, pattern, spark, favicon)

## Environment Variables

Salin `.env.example` menjadi `.env.local` (dan daftarkan juga di Vercel Project Settings):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only)
- `ADMIN_EMAIL` (server-only, email pemilik untuk `/dashboard`)
- `NEXT_PUBLIC_SITE_URL`

## Perintah

```bash
pnpm dev        # Development server
pnpm typecheck  # TypeScript check (tsc --noEmit)
pnpm build      # Production build
pnpm start      # Start production server
pnpm format     # Format dengan oxfmt
```

## Catatan Kode

- API Next.js 15 (`params`, `cookies()`) bersifat async — selalu `await`.
- Gunakan `createPublicSupabaseClient()` untuk pembacaan publik ter-cache agar halaman tetap mendukung SSG/ISR.
- Jangan mengimpor `createAdminSupabaseClient()` di Client Component.

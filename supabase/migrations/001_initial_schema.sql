-- Creativast Initial Schema
-- Normalized tables, RLS policies, atomic analytics RPC, storage buckets, and idempotent seed data.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Site Settings (singleton row id = 'main')
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'main' CHECK (id = 'main'),
  hero_label TEXT NOT NULL DEFAULT '',
  hero_headline TEXT NOT NULL DEFAULT '',
  hero_highlight TEXT NOT NULL DEFAULT '',
  hero_description TEXT NOT NULL DEFAULT '',
  about_headline TEXT NOT NULL DEFAULT '',
  about_accent TEXT NOT NULL DEFAULT '',
  about_body TEXT NOT NULL DEFAULT '',
  about_secondary TEXT NOT NULL DEFAULT '',
  showcase_headline TEXT NOT NULL DEFAULT '',
  showcase_description TEXT NOT NULL DEFAULT '',
  final_headline TEXT NOT NULL DEFAULT '',
  final_description TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  linkedin TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  behance TEXT NOT NULL DEFAULT '',
  cv_file_name TEXT NOT NULL DEFAULT '',
  cv_storage_path TEXT NOT NULL DEFAULT '',
  cv_updated_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Projects
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sort_order INTEGER NOT NULL DEFAULT 0,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'PRODUCT DESIGN',
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  problem TEXT NOT NULL DEFAULT '',
  process TEXT NOT NULL DEFAULT '',
  solution TEXT NOT NULL DEFAULT '',
  impact TEXT NOT NULL DEFAULT '',
  visual_theme TEXT NOT NULL DEFAULT 'project-visual project-visual--teal',
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_sort_order ON public.projects (sort_order);

-- 3. Daily Analytics Counters
CREATE TABLE IF NOT EXISTS public.analytics_daily (
  event_date DATE NOT NULL,
  event_type TEXT NOT NULL CHECK (
    event_type IN (
      'page_view',
      'project_view',
      'cv_download',
      'portfolio_download',
      'contact_click'
    )
  ),
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (event_date, event_type)
);

-- 4. Atomic Analytics Increment RPC
CREATE OR REPLACE FUNCTION public.increment_analytics_event(p_event_type TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_event_type NOT IN (
    'page_view',
    'project_view',
    'cv_download',
    'portfolio_download',
    'contact_click'
  ) THEN
    RAISE EXCEPTION 'Invalid analytics event type: %', p_event_type;
  END IF;

  INSERT INTO public.analytics_daily (event_date, event_type, count)
  VALUES (CURRENT_DATE, p_event_type, 1)
  ON CONFLICT (event_date, event_type)
  DO UPDATE SET count = public.analytics_daily.count + 1;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_analytics_event(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_analytics_event(TEXT) TO anon, authenticated, service_role;

-- 5. Row Level Security (RLS)
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_daily ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read site_settings" ON public.site_settings;
CREATE POLICY "Public read site_settings"
  ON public.site_settings
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Public read projects" ON public.projects;
CREATE POLICY "Public read projects"
  ON public.projects
  FOR SELECT
  USING (true);

-- analytics_daily has no public read/write policies:
-- writes happen through increment_analytics_event RPC; reads happen via server service_role in /api/admin/analytics.

-- 6. Storage Buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'creativast-projects',
  'creativast-projects',
  true,
  8388608,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'creativast-documents',
  'creativast-documents',
  false,
  10485760,
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read project images" ON storage.objects;
CREATE POLICY "Public read project images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'creativast-projects');

-- 7. Idempotent Seed Data
INSERT INTO public.site_settings (
  id,
  hero_label,
  hero_headline,
  hero_highlight,
  hero_description,
  about_headline,
  about_accent,
  about_body,
  about_secondary,
  showcase_headline,
  showcase_description,
  final_headline,
  final_description,
  email,
  linkedin,
  whatsapp,
  behance,
  cv_file_name,
  cv_storage_path
)
VALUES (
  'main',
  'PRODUCT DESIGNER · PROBLEM SOLVER',
  'Merancang kejelasan di balik',
  'kompleksitas.',
  'Saya menjembatani logika sistem, kebutuhan manusia, dan detail visual untuk mengubah masalah yang rumit menjadi pengalaman digital yang terasa sederhana.',
  'Visual yang baik menarik perhatian.',
  'Sistem yang baik mengarahkan tindakan.',
  'Saya tidak memulai dari layar. Saya memulai dari pertanyaan: siapa yang membutuhkan apa, informasi mana yang paling penting, dan bagaimana setiap keputusan membantu orang bergerak maju tanpa ragu.',
  'Bagi saya, UI adalah hasil dari struktur yang matang—arsitektur informasi, alur, bahasa, dan prioritas yang sudah dipikirkan bersama.',
  'Karya yang menjelaskan proses, bukan hanya hasil.',
  'Setiap studi kasus ditulis untuk menunjukkan bagaimana keputusan dibuat—dari masalah awal sampai dampak yang dapat dipertanggungjawabkan.',
  'Mari membuat sesuatu yang berguna, jujur, dan bertahan lama.',
  'Ceritakan konteks, tujuan, dan batasan Anda. Saya akan merespons dengan pertanyaan yang tepat—bukan janji yang berlebihan.',
  'hello@creativast.design',
  'https://www.linkedin.com',
  'https://wa.me/6280000000000',
  'https://www.behance.net',
  '',
  ''
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.projects (
  sort_order,
  slug,
  category,
  title,
  summary,
  problem,
  process,
  solution,
  impact,
  visual_theme,
  images
)
VALUES
  (
    0,
    'sakutani',
    'PRODUCT DESIGN',
    'SakuTani — Alur distribusi yang lebih mudah dipahami',
    'Menyederhanakan pencatatan hasil panen dan distribusi untuk kelompok tani dengan tingkat literasi digital yang beragam.',
    'Informasi stok tersebar di chat dan catatan manual, membuat keputusan pengiriman sering terlambat.',
    'Interview kontekstual, pemetaan peran, task flow, wireframe, lalu usability test dua putaran.',
    'Satu alur pencatatan bertahap dengan status yang jelas dan ringkasan harian untuk koordinator.',
    'Waktu rekap simulasi turun 42% dan 8 dari 10 partisipan menyelesaikan tugas tanpa bantuan.',
    'project-visual project-visual--teal',
    '[]'::jsonb
  ),
  (
    1,
    'ruangtemu',
    'SERVICE EXPERIENCE',
    'RuangTemu — Menata pengalaman event dari daftar hingga hadir',
    'Merancang sistem registrasi komunitas teknologi yang transparan bagi peserta, panitia, dan pembicara.',
    'Konfirmasi manual menimbulkan antrean, data ganda, dan ketidakjelasan kapasitas acara.',
    'Service blueprint, audit komunikasi, workshop lintas tim, prototipe, dan dry run bersama panitia.',
    'Registrasi mandiri, tiket digital, status kapasitas real-time, dan dashboard operasional sederhana.',
    'Check-in uji coba 2,3× lebih cepat dengan satu sumber data yang dipahami seluruh tim.',
    'project-visual project-visual--blue',
    '[]'::jsonb
  ),
  (
    2,
    'kelaskita',
    'INFORMATION ARCHITECTURE',
    'KelasKita — Navigasi belajar yang tidak membuat tersesat',
    'Merapikan arsitektur informasi platform belajar agar progres, materi, dan tugas terasa saling terhubung.',
    'Peserta kesulitan menemukan materi lanjutan dan tidak memahami hubungan antara modul dan tugas.',
    'Content inventory, card sorting, tree testing, wireframe, dan validasi bersama pengajar.',
    'Struktur berbasis tujuan belajar, progres kontekstual, dan jalur kembali yang konsisten.',
    'Keberhasilan pencarian materi naik dari 61% menjadi 89% pada pengujian terkontrol.',
    'project-visual project-visual--yellow',
    '[]'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;

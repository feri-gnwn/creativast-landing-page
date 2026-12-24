export type ProjectImage = {
  name: string
  path: string
  caption: string
}

export type Project = {
  id?: string
  number: string
  slug: string
  category: string
  title: string
  summary: string
  problem: string
  process: string
  solution: string
  impact: string
  className: string
  images?: ProjectImage[]
  updatedAt?: string
}

export type SiteContent = {
  heroLabel: string
  heroHeadline: string
  heroHighlight: string
  heroDescription: string
  aboutHeadline: string
  aboutAccent: string
  aboutBody: string
  aboutSecondary: string
  showcaseHeadline: string
  showcaseDescription: string
  finalHeadline: string
  finalDescription: string
  email: string
  linkedin: string
  whatsapp: string
  behance: string
  cvFileName: string
  projects: Project[]
  updatedAt?: string
}

export const ALLOWED_ANALYTICS_EVENTS = [
  "page_view",
  "project_view",
  "cv_download",
  "portfolio_download",
  "contact_click",
] as const

export type AnalyticsEvent = (typeof ALLOWED_ANALYTICS_EVENTS)[number]

export const PROJECT_VISUAL_THEMES = [
  "project-visual project-visual--teal",
  "project-visual project-visual--blue",
  "project-visual project-visual--yellow",
] as const

export const defaultContent: SiteContent = {
  heroLabel: "PRODUCT DESIGNER · PROBLEM SOLVER",
  heroHeadline: "Merancang kejelasan di balik",
  heroHighlight: "kompleksitas.",
  heroDescription:
    "Saya menjembatani logika sistem, kebutuhan manusia, dan detail visual untuk mengubah masalah yang rumit menjadi pengalaman digital yang terasa sederhana.",
  aboutHeadline: "Visual yang baik menarik perhatian.",
  aboutAccent: "Sistem yang baik mengarahkan tindakan.",
  aboutBody:
    "Saya tidak memulai dari layar. Saya memulai dari pertanyaan: siapa yang membutuhkan apa, informasi mana yang paling penting, dan bagaimana setiap keputusan membantu orang bergerak maju tanpa ragu.",
  aboutSecondary:
    "Bagi saya, UI adalah hasil dari struktur yang matang—arsitektur informasi, alur, bahasa, dan prioritas yang sudah dipikirkan bersama.",
  showcaseHeadline: "Karya yang menjelaskan proses, bukan hanya hasil.",
  showcaseDescription:
    "Setiap studi kasus ditulis untuk menunjukkan bagaimana keputusan dibuat—dari masalah awal sampai dampak yang dapat dipertanggungjawabkan.",
  finalHeadline: "Mari membuat sesuatu yang berguna, jujur, dan bertahan lama.",
  finalDescription:
    "Ceritakan konteks, tujuan, dan batasan Anda. Saya akan merespons dengan pertanyaan yang tepat—bukan janji yang berlebihan.",
  email: "hello@creativast.design",
  linkedin: "https://www.linkedin.com",
  whatsapp: "https://wa.me/6280000000000",
  behance: "https://www.behance.net",
  cvFileName: "",
  projects: [
    {
      number: "01",
      slug: "sakutani",
      category: "PRODUCT DESIGN",
      title: "SakuTani — Alur distribusi yang lebih mudah dipahami",
      summary:
        "Menyederhanakan pencatatan hasil panen dan distribusi untuk kelompok tani dengan tingkat literasi digital yang beragam.",
      problem:
        "Informasi stok tersebar di chat dan catatan manual, membuat keputusan pengiriman sering terlambat.",
      process:
        "Interview kontekstual, pemetaan peran, task flow, wireframe, lalu usability test dua putaran.",
      solution:
        "Satu alur pencatatan bertahap dengan status yang jelas dan ringkasan harian untuk koordinator.",
      impact:
        "Waktu rekap simulasi turun 42% dan 8 dari 10 partisipan menyelesaikan tugas tanpa bantuan.",
      className: "project-visual project-visual--teal",
      images: [],
    },
    {
      number: "02",
      slug: "ruangtemu",
      category: "SERVICE EXPERIENCE",
      title: "RuangTemu — Menata pengalaman event dari daftar hingga hadir",
      summary:
        "Merancang sistem registrasi komunitas teknologi yang transparan bagi peserta, panitia, dan pembicara.",
      problem:
        "Konfirmasi manual menimbulkan antrean, data ganda, dan ketidakjelasan kapasitas acara.",
      process:
        "Service blueprint, audit komunikasi, workshop lintas tim, prototipe, dan dry run bersama panitia.",
      solution:
        "Registrasi mandiri, tiket digital, status kapasitas real-time, dan dashboard operasional sederhana.",
      impact:
        "Check-in uji coba 2,3× lebih cepat dengan satu sumber data yang dipahami seluruh tim.",
      className: "project-visual project-visual--blue",
      images: [],
    },
    {
      number: "03",
      slug: "kelaskita",
      category: "INFORMATION ARCHITECTURE",
      title: "KelasKita — Navigasi belajar yang tidak membuat tersesat",
      summary:
        "Merapikan arsitektur informasi platform belajar agar progres, materi, dan tugas terasa saling terhubung.",
      problem:
        "Peserta kesulitan menemukan materi lanjutan dan tidak memahami hubungan antara modul dan tugas.",
      process:
        "Content inventory, card sorting, tree testing, wireframe, dan validasi bersama pengajar.",
      solution:
        "Struktur berbasis tujuan belajar, progres kontekstual, dan jalur kembali yang konsisten.",
      impact:
        "Keberhasilan pencarian materi naik dari 61% menjadi 89% pada pengujian terkontrol.",
      className: "project-visual project-visual--yellow",
      images: [],
    },
  ],
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

export function renumberProjects(projects: Project[]): Project[] {
  return projects.map((project, index) => ({
    ...project,
    number: String(index + 1).padStart(2, "0"),
  }))
}

export function projectImageUrl(path: string): string {
  const cleaned = path.trim()
  if (!cleaned) return ""
  if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
    return cleaned
  }
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "")
  if (!baseUrl) return ""
  const encodedPath = cleaned
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/")
  return `${baseUrl}/storage/v1/object/public/creativast-projects/${encodedPath}`
}

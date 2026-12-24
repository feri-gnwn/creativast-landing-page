import { unstable_cache } from "next/cache"
import {
  defaultContent,
  PROJECT_VISUAL_THEMES,
  renumberProjects,
  slugify,
  type Project,
  type ProjectImage,
  type SiteContent,
} from "./content"
import {
  createAdminSupabaseClient,
  createPublicSupabaseClient,
} from "./supabase/server"

type SiteSettingsRow = {
  id: string
  hero_label: string
  hero_headline: string
  hero_highlight: string
  hero_description: string
  about_headline: string
  about_accent: string
  about_body: string
  about_secondary: string
  showcase_headline: string
  showcase_description: string
  final_headline: string
  final_description: string
  email: string
  linkedin: string
  whatsapp: string
  behance: string
  cv_file_name: string
  cv_storage_path?: string
  cv_updated_at?: string | null
  updated_at?: string
}

type ProjectRow = {
  id: string
  sort_order: number
  slug: string
  category: string
  title: string
  summary: string
  problem: string
  process: string
  solution: string
  impact: string
  visual_theme: string
  images: unknown
  updated_at?: string
}

function normalizeImages(value: unknown): ProjectImage[] {
  if (!Array.isArray(value)) return []
  return value
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object",
    )
    .map((item) => ({
      name: typeof item.name === "string" ? item.name : "",
      path: typeof item.path === "string" ? item.path : "",
      caption: typeof item.caption === "string" ? item.caption : "",
    }))
    .filter((item) => Boolean(item.path))
}

function mapProjectRow(row: ProjectRow, index: number): Project {
  return {
    id: row.id,
    number: String(index + 1).padStart(2, "0"),
    slug: row.slug,
    category: row.category,
    title: row.title,
    summary: row.summary,
    problem: row.problem,
    process: row.process,
    solution: row.solution,
    impact: row.impact,
    className:
      row.visual_theme ||
      PROJECT_VISUAL_THEMES[index % PROJECT_VISUAL_THEMES.length],
    images: normalizeImages(row.images),
    updatedAt: row.updated_at,
  }
}

export async function fetchSiteContentUncached(): Promise<SiteContent> {
  const supabase = createPublicSupabaseClient()
  if (!supabase) {
    return defaultContent
  }

  try {
    const [settingsResult, projectsResult] = await Promise.all([
      supabase
        .from("site_settings")
        .select("*")
        .eq("id", "main")
        .maybeSingle<SiteSettingsRow>(),
      supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .returns<ProjectRow[]>(),
    ])

    if (settingsResult.error || projectsResult.error) {
      return defaultContent
    }

    const settings = settingsResult.data
    const projectRows = projectsResult.data ?? []

    if (!settings && projectRows.length === 0) {
      return defaultContent
    }

    const projects =
      projectRows.length > 0
        ? projectRows.map((row, index) => mapProjectRow(row, index))
        : defaultContent.projects

    if (!settings) {
      return {
        ...defaultContent,
        projects,
      }
    }

    return {
      heroLabel: settings.hero_label || defaultContent.heroLabel,
      heroHeadline: settings.hero_headline || defaultContent.heroHeadline,
      heroHighlight: settings.hero_highlight || defaultContent.heroHighlight,
      heroDescription:
        settings.hero_description || defaultContent.heroDescription,
      aboutHeadline: settings.about_headline || defaultContent.aboutHeadline,
      aboutAccent: settings.about_accent || defaultContent.aboutAccent,
      aboutBody: settings.about_body || defaultContent.aboutBody,
      aboutSecondary: settings.about_secondary || defaultContent.aboutSecondary,
      showcaseHeadline:
        settings.showcase_headline || defaultContent.showcaseHeadline,
      showcaseDescription:
        settings.showcase_description || defaultContent.showcaseDescription,
      finalHeadline: settings.final_headline || defaultContent.finalHeadline,
      finalDescription:
        settings.final_description || defaultContent.finalDescription,
      email: settings.email || defaultContent.email,
      linkedin: settings.linkedin || defaultContent.linkedin,
      whatsapp: settings.whatsapp || defaultContent.whatsapp,
      behance: settings.behance || defaultContent.behance,
      cvFileName: settings.cv_file_name ?? "",
      projects,
      updatedAt: settings.updated_at,
    }
  } catch {
    return defaultContent
  }
}

export const getSiteContent = unstable_cache(
  fetchSiteContentUncached,
  ["site-content"],
  {
    tags: ["site-content"],
    revalidate: 3600,
  },
)

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback
}

function normalizeUniqueProjects(input: Project[]): Project[] {
  const usedSlugs = new Set<string>()
  const normalized: Project[] = input.map((project, index) => {
    const baseSlug =
      slugify(project.slug || project.title) || `proyek-${index + 1}`
    let uniqueSlug = baseSlug
    let counter = 2
    while (usedSlugs.has(uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter}`
      counter += 1
    }
    usedSlugs.add(uniqueSlug)

    const theme =
      typeof project.className === "string" && project.className.trim()
        ? project.className.trim()
        : PROJECT_VISUAL_THEMES[index % PROJECT_VISUAL_THEMES.length]

    return {
      id: project.id,
      number: String(index + 1).padStart(2, "0"),
      slug: uniqueSlug,
      category: asString(project.category, "PRODUCT DESIGN"),
      title: asString(project.title, "Proyek baru"),
      summary: asString(project.summary),
      problem: asString(project.problem),
      process: asString(project.process),
      solution: asString(project.solution),
      impact: asString(project.impact),
      className: theme,
      images: normalizeImages(project.images),
    }
  })

  return renumberProjects(normalized)
}

export async function saveSiteContentToDb(
  input: SiteContent,
): Promise<SiteContent> {
  const supabase = createAdminSupabaseClient()
  if (!supabase) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY atau NEXT_PUBLIC_SUPABASE_URL belum dikonfigurasi.",
    )
  }

  const projects = normalizeUniqueProjects(
    Array.isArray(input.projects) ? input.projects : [],
  )
  const now = new Date().toISOString()

  const settingsPayload = {
    id: "main",
    hero_label: asString(input.heroLabel),
    hero_headline: asString(input.heroHeadline),
    hero_highlight: asString(input.heroHighlight),
    hero_description: asString(input.heroDescription),
    about_headline: asString(input.aboutHeadline),
    about_accent: asString(input.aboutAccent),
    about_body: asString(input.aboutBody),
    about_secondary: asString(input.aboutSecondary),
    showcase_headline: asString(input.showcaseHeadline),
    showcase_description: asString(input.showcaseDescription),
    final_headline: asString(input.finalHeadline),
    final_description: asString(input.finalDescription),
    email: asString(input.email),
    linkedin: asString(input.linkedin),
    whatsapp: asString(input.whatsapp),
    behance: asString(input.behance),
    cv_file_name: asString(input.cvFileName),
    updated_at: now,
  }

  const { error: settingsError } = await supabase
    .from("site_settings")
    .upsert(settingsPayload, { onConflict: "id" })

  if (settingsError) {
    throw new Error(`Gagal menyimpan pengaturan: ${settingsError.message}`)
  }

  const { data: existingRows, error: listError } = await supabase
    .from("projects")
    .select("slug")

  if (listError) {
    throw new Error(`Gagal membaca daftar proyek: ${listError.message}`)
  }

  const nextSlugs = new Set(projects.map((p) => p.slug))
  const slugsToDelete = (existingRows ?? [])
    .map((row) => row.slug as string)
    .filter((slug) => !nextSlugs.has(slug))

  if (slugsToDelete.length > 0) {
    const { error: deleteError } = await supabase
      .from("projects")
      .delete()
      .in("slug", slugsToDelete)

    if (deleteError) {
      throw new Error(`Gagal menghapus proyek lama: ${deleteError.message}`)
    }
  }

  if (projects.length > 0) {
    const upsertRows = projects.map((project, index) => ({
      sort_order: index,
      slug: project.slug,
      category: project.category,
      title: project.title,
      summary: project.summary,
      problem: project.problem,
      process: project.process,
      solution: project.solution,
      impact: project.impact,
      visual_theme: project.className,
      images: project.images ?? [],
      updated_at: now,
    }))

    const { error: upsertError } = await supabase
      .from("projects")
      .upsert(upsertRows, { onConflict: "slug" })

    if (upsertError) {
      throw new Error(`Gagal menyimpan proyek: ${upsertError.message}`)
    }
  }

  return fetchSiteContentUncached()
}

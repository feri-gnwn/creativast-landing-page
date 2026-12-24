export const SITE_NAME = "Creativast"

export const DEFAULT_SEO_TITLE =
  "Creativast — Product Designer & Problem Solver"

export const DEFAULT_SEO_DESCRIPTION =
  "Portofolio Product Design Creativast. Merancang kejelasan di balik kompleksitas melalui arsitektur informasi, riset, dan eksekusi desain yang terukur."

export function getSiteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : "") ||
    "https://creativast.vercel.app"

  return configured.replace(/\/+$/, "")
}

export function absoluteUrl(path: string): string {
  const base = getSiteUrl()
  const normalized = path.startsWith("/") ? path : `/${path}`
  return `${base}${normalized}`
}

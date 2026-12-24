import type { MetadataRoute } from "next"
import { getSiteContent } from "@/lib/content-server"
import { absoluteUrl } from "@/lib/site"

function toDate(value?: string): Date {
  if (!value) return new Date()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getSiteContent()
  const siteLastModified = toDate(content.updatedAt)

  return [
    {
      url: absoluteUrl("/"),
      lastModified: siteLastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/portfolio"),
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...content.projects.map((project) => ({
      url: absoluteUrl(`/work/${project.slug}`),
      lastModified: toDate(project.updatedAt ?? content.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ]
}

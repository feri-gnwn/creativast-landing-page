import type { AnalyticsEvent, ProjectImage, SiteContent } from "./content"

async function parseJson<T>(response: Response, fallbackError: string): Promise<T> {
  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const message =
      payload && typeof payload.error === "string"
        ? payload.error
        : fallbackError
    throw new Error(message)
  }
  return payload as T
}

export async function saveContent(content: SiteContent): Promise<SiteContent> {
  const response = await fetch("/api/admin/content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(content),
  })
  const result = await parseJson<{ content: SiteContent }>(
    response,
    "Konten gagal disimpan",
  )
  return result.content
}

export async function uploadCv(file: File): Promise<{
  name: string
  size: number
  updatedAt: string
}> {
  const formData = new FormData()
  formData.append("file", file)
  const response = await fetch("/api/admin/cv", {
    method: "POST",
    body: formData,
  })
  const result = await parseJson<{
    meta: { name: string; size: number; updatedAt: string }
  }>(response, "CV gagal diunggah")
  return result.meta
}

export async function uploadProjectImage(
  file: File,
  slug: string,
): Promise<ProjectImage> {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("slug", slug)
  const response = await fetch("/api/admin/project-image", {
    method: "POST",
    body: formData,
  })
  const result = await parseJson<{ image: ProjectImage }>(
    response,
    "Gambar gagal diunggah",
  )
  return result.image
}

export async function deleteProjectImage(path: string): Promise<void> {
  const response = await fetch(
    `/api/admin/project-image?path=${encodeURIComponent(path)}`,
    { method: "DELETE" },
  )
  await parseJson<{ ok: boolean }>(response, "Gambar gagal dihapus")
}

export async function downloadCv(): Promise<void> {
  const response = await fetch("/api/cv", { method: "GET" })
  if (!response.ok) {
    throw new Error("CV belum tersedia")
  }
  const blob = await response.blob()
  const disposition = response.headers.get("Content-Disposition") ?? ""
  const match = disposition.match(/filename="([^"]+)"/)
  const fileName = match?.[1] ?? "Creativast-CV.pdf"
  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = objectUrl
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(objectUrl)
}

export function trackEvent(event: AnalyticsEvent): void {
  const payload = JSON.stringify({ event })

  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    const blob = new Blob([payload], { type: "application/json" })
    const queued = navigator.sendBeacon("/api/analytics/track", blob)
    if (queued) return
  }

  void fetch("/api/analytics/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => undefined)
}

export type AnalyticsPayload = {
  days: Array<{
    date: string
    page_view: number
    project_view: number
    cv_download: number
    portfolio_download: number
    contact_click: number
  }>
  totals: Record<string, number>
}

export async function fetchAnalytics(): Promise<AnalyticsPayload> {
  const response = await fetch("/api/admin/analytics", {
    method: "GET",
    cache: "no-store",
  })
  return parseJson<AnalyticsPayload>(response, "Analytics gagal dimuat")
}

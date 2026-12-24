import { revalidatePath, revalidateTag } from "next/cache"
import { NextResponse } from "next/server"
import type { SiteContent } from "@/lib/content"
import { saveSiteContentToDb } from "@/lib/content-server"
import { requireAdmin } from "@/lib/supabase/admin-auth"

export async function PUT(request: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: "Body JSON tidak valid." },
      { status: 400 },
    )
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Payload konten tidak valid." },
      { status: 400 },
    )
  }

  try {
    const saved = await saveSiteContentToDb(body as SiteContent)
    revalidateTag("site-content")
    revalidatePath("/", "layout")
    revalidatePath("/sitemap.xml")
    return NextResponse.json({ content: saved })
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Konten gagal disimpan.",
      },
      { status: 500 },
    )
  }
}

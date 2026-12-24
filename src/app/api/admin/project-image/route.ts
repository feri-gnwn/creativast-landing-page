import { NextResponse } from "next/server"
import { slugify } from "@/lib/content"
import { requireAdmin } from "@/lib/supabase/admin-auth"
import { createAdminSupabaseClient } from "@/lib/supabase/server"

const PROJECTS_BUCKET = "creativast-projects"
const MAX_IMAGE_BYTES = 8 * 1024 * 1024
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
])

function sanitizeFileName(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
  return cleaned || "image"
}

export async function POST(request: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response

  const adminClient = createAdminSupabaseClient()
  if (!adminClient) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi." },
      { status: 503 },
    )
  }

  const formData = await request.formData().catch(() => null)
  const file = formData?.get("file")
  const rawSlug = formData?.get("slug")

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "File gambar wajib dipilih." },
      { status: 400 },
    )
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Format gambar harus JPG, PNG, WebP, atau GIF." },
      { status: 400 },
    )
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Ukuran gambar maksimal 8 MB." },
      { status: 400 },
    )
  }

  const safeSlug =
    slugify(typeof rawSlug === "string" ? rawSlug : "") || "project"
  const safeFileName = sanitizeFileName(file.name)
  const storagePath = `${safeSlug}/${Date.now()}-${safeFileName}`

  const buffer = await file.arrayBuffer()
  const { error: uploadError } = await adminClient.storage
    .from(PROJECTS_BUCKET)
    .upload(storagePath, buffer, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    })

  if (uploadError) {
    return NextResponse.json(
      { error: `Gagal mengunggah gambar: ${uploadError.message}` },
      { status: 500 },
    )
  }

  return NextResponse.json({
    image: {
      name: file.name,
      path: storagePath,
      caption: "",
    },
  })
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response

  const adminClient = createAdminSupabaseClient()
  if (!adminClient) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi." },
      { status: 503 },
    )
  }

  const { searchParams } = new URL(request.url)
  const path = searchParams.get("path")?.trim() ?? ""

  if (
    !path ||
    path.startsWith("/") ||
    path.includes("..") ||
    path.includes("\\")
  ) {
    return NextResponse.json(
      { error: "Path gambar tidak valid." },
      { status: 400 },
    )
  }

  const { error } = await adminClient.storage
    .from(PROJECTS_BUCKET)
    .remove([path])

  if (error) {
    return NextResponse.json(
      { error: `Gagal menghapus gambar: ${error.message}` },
      { status: 500 },
    )
  }

  return NextResponse.json({ ok: true })
}

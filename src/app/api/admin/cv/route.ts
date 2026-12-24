import { revalidateTag } from "next/cache"
import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/supabase/admin-auth"
import { createAdminSupabaseClient } from "@/lib/supabase/server"

const CV_BUCKET = "creativast-documents"
const CV_PATH = "cv.pdf"
const MAX_CV_BYTES = 10 * 1024 * 1024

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

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "File PDF wajib dipilih." },
      { status: 400 },
    )
  }

  if (file.type !== "application/pdf") {
    return NextResponse.json(
      { error: "Format file harus berupa PDF." },
      { status: 400 },
    )
  }

  if (file.size > MAX_CV_BYTES) {
    return NextResponse.json(
      { error: "Ukuran file maksimal 10 MB." },
      { status: 400 },
    )
  }

  const buffer = await file.arrayBuffer()
  const { error: uploadError } = await adminClient.storage
    .from(CV_BUCKET)
    .upload(CV_PATH, buffer, {
      contentType: "application/pdf",
      upsert: true,
    })

  if (uploadError) {
    return NextResponse.json(
      { error: `Gagal mengunggah CV: ${uploadError.message}` },
      { status: 500 },
    )
  }

  const updatedAt = new Date().toISOString()
  const { error: dbError } = await adminClient
    .from("site_settings")
    .update({
      cv_file_name: file.name,
      cv_storage_path: CV_PATH,
      cv_updated_at: updatedAt,
      updated_at: updatedAt,
    })
    .eq("id", "main")

  if (dbError) {
    return NextResponse.json(
      { error: `Gagal memperbarui metadata CV: ${dbError.message}` },
      { status: 500 },
    )
  }

  revalidateTag("site-content")

  return NextResponse.json({
    meta: {
      name: file.name,
      size: file.size,
      updatedAt,
    },
  })
}

import { NextResponse } from "next/server"
import {
  createAdminSupabaseClient,
  createPublicSupabaseClient,
} from "@/lib/supabase/server"

const CV_BUCKET = "creativast-documents"

function sanitizeDownloadFilename(name: string): string {
  const cleaned = name
    .replace(/[\r\n"]/g, "")
    .replace(/[^a-zA-Z0-9._ -]/g, "-")
    .trim()
  return cleaned || "Creativast-CV.pdf"
}

export async function GET() {
  const adminClient = createAdminSupabaseClient()
  if (!adminClient) {
    return NextResponse.json({ error: "CV belum tersedia." }, { status: 404 })
  }

  const { data: settings, error: settingsError } = await adminClient
    .from("site_settings")
    .select("cv_file_name, cv_storage_path")
    .eq("id", "main")
    .maybeSingle<{ cv_file_name: string; cv_storage_path: string }>()

  if (settingsError || !settings?.cv_storage_path) {
    return NextResponse.json({ error: "CV belum tersedia." }, { status: 404 })
  }

  const { data: fileBlob, error: downloadError } = await adminClient.storage
    .from(CV_BUCKET)
    .download(settings.cv_storage_path)

  if (downloadError || !fileBlob) {
    return NextResponse.json({ error: "CV belum tersedia." }, { status: 404 })
  }

  const publicClient = createPublicSupabaseClient()
  if (publicClient) {
    void publicClient
      .rpc("increment_analytics_event", { p_event_type: "cv_download" })
      .then(() => undefined, () => undefined)
  }

  const fileName = sanitizeDownloadFilename(
    settings.cv_file_name || "Creativast-CV.pdf",
  )

  return new NextResponse(fileBlob, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
    },
  })
}

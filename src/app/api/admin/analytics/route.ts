import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/supabase/admin-auth"
import { createAdminSupabaseClient } from "@/lib/supabase/server"

type AnalyticsRow = {
  event_date: string
  event_type: string
  count: number
}

export async function GET() {
  const auth = await requireAdmin()
  if (!auth.ok) return auth.response

  const adminClient = createAdminSupabaseClient()
  if (!adminClient) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi." },
      { status: 503 },
    )
  }

  const sinceDate = new Date()
  sinceDate.setUTCDate(sinceDate.getUTCDate() - 29)
  const sinceIso = sinceDate.toISOString().slice(0, 10)

  const { data, error } = await adminClient
    .from("analytics_daily")
    .select("event_date, event_type, count")
    .gte("event_date", sinceIso)
    .order("event_date", { ascending: true })
    .returns<AnalyticsRow[]>()

  if (error) {
    return NextResponse.json(
      { error: `Gagal memuat analytics: ${error.message}` },
      { status: 500 },
    )
  }

  const totals: Record<string, number> = {
    page_view: 0,
    project_view: 0,
    cv_download: 0,
    portfolio_download: 0,
    contact_click: 0,
  }

  const dayMap = new Map<
    string,
    {
      date: string
      page_view: number
      project_view: number
      cv_download: number
      portfolio_download: number
      contact_click: number
    }
  >()

  for (const row of data ?? []) {
    const key = row.event_date
    let entry = dayMap.get(key)
    if (!entry) {
      entry = {
        date: key,
        page_view: 0,
        project_view: 0,
        cv_download: 0,
        portfolio_download: 0,
        contact_click: 0,
      }
      dayMap.set(key, entry)
    }

    const amount = Number(row.count ?? 0)
    if (row.event_type in entry) {
      entry[row.event_type as keyof Omit<typeof entry, "date">] += amount
    }
    totals[row.event_type] = (totals[row.event_type] ?? 0) + amount
  }

  const days = Array.from(dayMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date),
  )

  return NextResponse.json({ days, totals })
}

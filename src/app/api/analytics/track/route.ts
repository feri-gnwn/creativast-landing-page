import { NextResponse } from "next/server"
import {
  ALLOWED_ANALYTICS_EVENTS,
  type AnalyticsEvent,
} from "@/lib/content"
import { createPublicSupabaseClient } from "@/lib/supabase/server"

const allowedSet = new Set<string>(ALLOWED_ANALYTICS_EVENTS)

export async function POST(request: Request) {
  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 })
  }

  const event =
    payload &&
    typeof payload === "object" &&
    "event" in payload &&
    typeof (payload as { event: unknown }).event === "string"
      ? (payload as { event: string }).event
      : ""

  if (!allowedSet.has(event)) {
    return NextResponse.json(
      { error: "Event analytics tidak dikenal." },
      { status: 400 },
    )
  }

  const supabase = createPublicSupabaseClient()
  if (!supabase) {
    return NextResponse.json({ ok: true })
  }

  await supabase.rpc("increment_analytics_event", {
    p_event_type: event as AnalyticsEvent,
  })

  return NextResponse.json({ ok: true })
}

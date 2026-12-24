"use client"

import { useEffect } from "react"
import { trackEvent } from "@/lib/api-client"
import type { AnalyticsEvent } from "@/lib/content"

export default function AnalyticsTracker({ event }: { event: AnalyticsEvent }) {
  useEffect(() => {
    trackEvent(event)
  }, [event])

  return null
}

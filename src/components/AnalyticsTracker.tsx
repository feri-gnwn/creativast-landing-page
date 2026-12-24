"use client"

import { useEffect, useRef } from "react"
import { trackEvent } from "@/lib/api-client"
import type { AnalyticsEvent } from "@/lib/content"

export default function AnalyticsTracker({ event }: { event: AnalyticsEvent }) {
  const trackedRef = useRef<string | null>(null)

  useEffect(() => {
    if (trackedRef.current === event) return
    trackedRef.current = event
    trackEvent(event)
  }, [event])

  return null
}

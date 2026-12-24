"use client"

import type { ReactNode } from "react"
import { trackEvent } from "@/lib/api-client"
import type { AnalyticsEvent } from "@/lib/content"

export default function TrackedLink({
  event,
  href,
  className,
  target,
  rel,
  children,
}: {
  event?: AnalyticsEvent
  href: string
  className?: string
  target?: string
  rel?: string
  children: ReactNode
}) {
  return (
    <a
      href={href}
      className={className}
      target={target}
      rel={rel}
      onClick={() => {
        if (event) trackEvent(event)
      }}
    >
      {children}
    </a>
  )
}

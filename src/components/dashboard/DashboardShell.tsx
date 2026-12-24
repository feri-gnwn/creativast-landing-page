"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import type { SiteContent } from "@/lib/content"
import { createBrowserSupabaseClient } from "@/lib/supabase/client"
import DashboardClient from "./DashboardClient"
import LoginClient from "./LoginClient"

type DashboardShellProps = {
  initialContent: SiteContent
  initialAuthorized: boolean
  initialAuthError: string
  supabaseConfigured: boolean
}

export default function DashboardShell({
  initialContent,
  initialAuthorized,
  initialAuthError,
  supabaseConfigured,
}: DashboardShellProps) {
  const router = useRouter()
  const [content, setContent] = useState<SiteContent>(initialContent)
  const [authorized, setAuthorized] = useState(initialAuthorized)

  async function handleLogout() {
    const supabase = createBrowserSupabaseClient()
    if (supabase) {
      await supabase.auth.signOut()
    }
    setAuthorized(false)
    router.refresh()
  }

  function handleLoginSuccess() {
    setAuthorized(true)
    router.refresh()
  }

  if (!authorized) {
    return (
      <LoginClient
        onSuccess={handleLoginSuccess}
        initialError={initialAuthError}
        supabaseConfigured={supabaseConfigured}
      />
    )
  }

  return (
    <DashboardClient
      content={content}
      onChange={setContent}
      onLogout={handleLogout}
    />
  )
}

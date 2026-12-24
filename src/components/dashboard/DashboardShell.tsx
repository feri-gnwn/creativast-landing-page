"use client"

import dynamic from "next/dynamic"
import { useState } from "react"
import { useRouter } from "next/navigation"
import type { SiteContent } from "@/lib/content"
import { createBrowserSupabaseClient } from "@/lib/supabase/client"
import LoginClient from "./LoginClient"

const DashboardClient = dynamic(() => import("./DashboardClient"), {
  loading: () => <main className="loading-page">Memuat workspace…</main>,
})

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

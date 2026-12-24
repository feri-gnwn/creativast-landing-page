import type { Metadata } from "next"
import DashboardShell from "@/components/dashboard/DashboardShell"
import { getSiteContent } from "@/lib/content-server"
import { getAuthorizedAdmin } from "@/lib/supabase/admin-auth"
import { isSupabasePublicConfigured } from "@/lib/supabase/config"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Dashboard",
  robots: {
    index: false,
    follow: false,
  },
}

export default async function DashboardPage() {
  const [content, authResult] = await Promise.all([
    getSiteContent(),
    getAuthorizedAdmin(),
  ])

  return (
    <DashboardShell
      initialContent={content}
      initialAuthorized={authResult.ok}
      initialAuthError={
        authResult.ok || authResult.status === 401 ? "" : authResult.error
      }
      supabaseConfigured={isSupabasePublicConfigured()}
    />
  )
}

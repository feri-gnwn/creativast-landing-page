import { NextResponse } from "next/server"
import {
  isSupabaseAdminConfigured,
  isSupabasePublicConfigured,
} from "@/lib/supabase/config"

export function GET() {
  return NextResponse.json({
    status: "ok",
    supabaseConfigured: isSupabasePublicConfigured(),
    adminConfigured: isSupabaseAdminConfigured(),
  })
}

import type { User } from "@supabase/supabase-js"
import { NextResponse } from "next/server"
import {
  getAdminEmail,
  isSupabasePublicConfigured,
} from "./config"
import { createServerSupabaseClient } from "./server"

export type AdminAuthResult =
  | { ok: true; user: User }
  | { ok: false; status: 401 | 403 | 503; error: string }

export async function getAuthorizedAdmin(): Promise<AdminAuthResult> {
  const adminEmail = getAdminEmail()

  if (!isSupabasePublicConfigured() || !adminEmail) {
    return {
      ok: false,
      status: 503,
      error:
        "Supabase Auth atau ADMIN_EMAIL belum dikonfigurasi di environment server.",
    }
  }

  const supabase = await createServerSupabaseClient()
  if (!supabase) {
    return {
      ok: false,
      status: 503,
      error: "Koneksi Supabase server belum tersedia.",
    }
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return {
      ok: false,
      status: 401,
      error: "Silakan login terlebih dahulu.",
    }
  }

  if (!user.email || user.email.toLowerCase() !== adminEmail) {
    return {
      ok: false,
      status: 403,
      error: "Akun ini tidak memiliki akses admin.",
    }
  }

  return { ok: true, user }
}

export async function requireAdmin(): Promise<
  { ok: true; user: User } | { ok: false; response: NextResponse }
> {
  const result = await getAuthorizedAdmin()
  if (result.ok) {
    return result
  }

  return {
    ok: false,
    response: NextResponse.json(
      { error: result.error },
      { status: result.status },
    ),
  }
}

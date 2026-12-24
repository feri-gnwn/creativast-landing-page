import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import {
  getSupabaseAnonKey,
  getSupabaseUrl,
} from "./lib/supabase/config"

export async function middleware(request: NextRequest) {
  const url = getSupabaseUrl()
  const anonKey = getSupabaseAnonKey()

  if (!url || !anonKey) {
    return NextResponse.next({ request })
  }

  let response = NextResponse.next({ request })

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value)
        })
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options)
        })
      },
    },
  })

  // Refresh session cookies if expired. Route handlers still verify JWT + ADMIN_EMAIL.
  await supabase.auth.getUser()

  return response
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/admin/:path*"],
}

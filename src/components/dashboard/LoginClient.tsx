"use client"

import Link from "next/link"
import { useState, type FormEvent } from "react"
import { IconArrowLeft, IconArrowRight } from "@/components/Icons"
import Logo from "@/components/Logo"
import SectionLabel from "@/components/SectionLabel"
import { createBrowserSupabaseClient } from "@/lib/supabase/client"

export default function LoginClient({
  onSuccess,
  initialError = "",
  supabaseConfigured,
}: {
  onSuccess: () => void
  initialError?: string
  supabaseConfigured: boolean
}) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState(initialError)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const supabase = createBrowserSupabaseClient()
    if (!supabase) {
      setError(
        "NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY belum dikonfigurasi.",
      )
      return
    }

    setBusy(true)
    setError("")

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError) {
      setError("Email atau password tidak cocok dengan akun pemilik.")
      setBusy(false)
      return
    }

    setBusy(false)
    onSuccess()
  }

  return (
    <main className="login-page">
      <div className="login-aside">
        <Logo light />
        <div>
          <SectionLabel light>PRIVATE WORKSPACE</SectionLabel>
          <h1>Ruang tenang untuk mengelola karya.</h1>
          <p>
            Konten publik di depan. Keputusan, progres, dan catatan kerja tetap
            terorganisir di belakang.
          </p>
        </div>
        <p className="login-aside-note">
          Creativast owner dashboard · protected workspace
        </p>
      </div>
      <div className="login-panel">
        <Link className="back-link" href="/">
          <IconArrowLeft size={14} />
          <span>Kembali ke portfolio</span>
        </Link>
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-mark">
            <img src="/assets/d1986.svg" alt="" width={40} height={40} />
          </div>
          <SectionLabel>OWNER ACCESS</SectionLabel>
          <h2>Masuk ke dashboard</h2>
          <p>
            Gunakan akun Supabase Auth dengan email pemilik yang terdaftar pada
            konfigurasi server.
          </p>
          <label htmlFor="owner-email">Email</label>
          <input
            id="owner-email"
            value={email}
            type="email"
            autoComplete="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@email.com"
            required
          />
          <label htmlFor="owner-password">Password</label>
          <input
            id="owner-password"
            value={password}
            type="password"
            autoComplete="current-password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password akun"
            required
          />
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="login-button"
            type="submit"
            disabled={busy || !supabaseConfigured}
          >
            {busy ? (
              "Memproses…"
            ) : (
              <>
                Masuk dengan aman <IconArrowRight size={16} />
              </>
            )}
          </button>
          <p className="security-note">
            Akses diverifikasi server menggunakan Supabase Auth SSR dan{" "}
            <strong>ADMIN_EMAIL</strong>.
          </p>
        </form>
      </div>
    </main>
  )
}

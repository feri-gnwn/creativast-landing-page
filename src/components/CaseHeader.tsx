"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import Logo from "./Logo"

export default function CaseHeader() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 18)
    updateHeader()
    window.addEventListener("scroll", updateHeader, { passive: true })
    return () => window.removeEventListener("scroll", updateHeader)
  }, [])

  return (
    <header className={`case-header ${scrolled ? "header--scrolled" : ""}`}>
      <Logo />
      <Link className="back-link" href="/#karya">
        ← Kembali ke showcase
      </Link>
    </header>
  )
}

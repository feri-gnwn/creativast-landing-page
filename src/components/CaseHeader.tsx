"use client"

import Link from "next/link"
import Logo from "./Logo"
import { useScrolled } from "./useScrolled"

export default function CaseHeader() {
  const scrolled = useScrolled(18)

  return (
    <header className={`case-header ${scrolled ? "header--scrolled" : ""}`}>
      <Logo />
      <Link className="back-link" href="/#karya">
        ← Kembali ke showcase
      </Link>
    </header>
  )
}

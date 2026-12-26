"use client"

import Link from "next/link"
import { IconArrowLeft } from "./Icons"
import Logo from "./Logo"
import { useScrolled } from "./useScrolled"

export default function CaseHeader() {
  const scrolled = useScrolled(18)

  return (
    <header className={`case-header ${scrolled ? "header--scrolled" : ""}`}>
      <Logo />
      <Link className="back-link" href="/#karya">
        <IconArrowLeft size={14} />
        <span>
          Kembali <span className="back-link-extra">ke showcase</span>
        </span>
      </Link>
    </header>
  )
}

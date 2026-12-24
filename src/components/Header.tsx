"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { trackEvent } from "@/lib/api-client"
import CvDownloadButton from "./CvDownloadButton"
import Logo from "./Logo"

export default function Header({ email }: { email: string }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 18)
    updateHeader()
    window.addEventListener("scroll", updateHeader, { passive: true })
    return () => window.removeEventListener("scroll", updateHeader)
  }, [])

  return (
    <header
      className={`site-header ${menuOpen ? "menu-open" : ""} ${
        scrolled ? "header--scrolled" : ""
      }`}
    >
      <Logo />
      <nav className="desktop-nav" aria-label="Navigasi utama">
        <a href="#tentang">Tentang</a>
        <a href="#karya">Karya</a>
        <a href="#prinsip">Prinsip</a>
        <CvDownloadButton />
        <Link href="/portfolio">Portfolio</Link>
      </nav>
      <button
        type="button"
        className="mobile-menu-toggle"
        onClick={() => setMenuOpen((current) => !current)}
        aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
        aria-expanded={menuOpen}
      >
        <span />
        <span />
      </button>
      <a
        className="header-cta"
        href={`mailto:${email}`}
        onClick={() => trackEvent("contact_click")}
      >
        Mari bicara <span>↗</span>
      </a>
      <nav
        className={`mobile-nav ${menuOpen ? "mobile-nav--open" : ""}`}
        aria-label="Navigasi mobile"
      >
        <a href="#tentang" onClick={() => setMenuOpen(false)}>
          Tentang <span>01</span>
        </a>
        <a href="#karya" onClick={() => setMenuOpen(false)}>
          Karya <span>02</span>
        </a>
        <a href="#prinsip" onClick={() => setMenuOpen(false)}>
          Prinsip <span>03</span>
        </a>
        <CvDownloadButton className="mobile-download-link" />
        <Link href="/portfolio" onClick={() => setMenuOpen(false)}>
          Download portfolio <span>04</span>
        </Link>
        <a
          href={`mailto:${email}`}
          onClick={() => {
            setMenuOpen(false)
            trackEvent("contact_click")
          }}
        >
          Hubungi saya <span>↗</span>
        </a>
      </nav>
    </header>
  )
}

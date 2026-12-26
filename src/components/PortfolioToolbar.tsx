"use client"

import Link from "next/link"
import { trackEvent } from "@/lib/api-client"
import { IconArrowLeft } from "./Icons"

export default function PortfolioToolbar() {
  function printPortfolio() {
    trackEvent("portfolio_download")
    window.print()
  }

  return (
    <div className="portfolio-toolbar">
      <Link href="/">
        <IconArrowLeft size={14} />
        <span>Kembali</span>
      </Link>
      <p>
        Atur tujuan ke “Save as PDF” dan pilih Landscape (tautan tiap proyek
        dapat diklik).
      </p>
      <button type="button" onClick={printPortfolio}>
        Download PDF landscape
      </button>
    </div>
  )
}

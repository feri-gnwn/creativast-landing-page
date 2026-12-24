"use client"

import Link from "next/link"
import { trackEvent } from "@/lib/api-client"

export default function PortfolioToolbar() {
  function printPortfolio() {
    trackEvent("portfolio_download")
    window.print()
  }

  return (
    <div className="portfolio-toolbar">
      <Link href="/">← Kembali</Link>
      <p>Atur tujuan printer ke “Save as PDF” dan pilih Landscape.</p>
      <button type="button" onClick={printPortfolio}>
        Download PDF landscape
      </button>
    </div>
  )
}

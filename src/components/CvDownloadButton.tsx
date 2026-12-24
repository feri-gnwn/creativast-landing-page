"use client"

import { useState } from "react"
import { downloadCv } from "@/lib/api-client"

export default function CvDownloadButton({
  className = "",
}: {
  className?: string
}) {
  const [message, setMessage] = useState("")

  async function handleDownload() {
    try {
      await downloadCv()
      setMessage("")
    } catch {
      setMessage("CV belum tersedia")
    }
  }

  return (
    <span className="cv-download-wrap">
      <button type="button" className={className} onClick={handleDownload}>
        Download CV
      </button>
      {message && <small>{message}</small>}
    </span>
  )
}

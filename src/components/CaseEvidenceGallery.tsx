"use client"

import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"

export type GalleryImage = {
  src: string
  name: string
  caption: string
  alt: string
}

export default function CaseEvidenceGallery({
  images,
  projectTitle,
}: {
  images: GalleryImage[]
  projectTitle: string
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  const close = useCallback(() => {
    setActiveIndex(null)
    setZoomed(false)
  }, [])

  const showPrev = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null || images.length <= 1) return current
      return (current - 1 + images.length) % images.length
    })
    setZoomed(false)
  }, [images.length])

  const showNext = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null || images.length <= 1) return current
      return (current + 1) % images.length
    })
    setZoomed(false)
  }, [images.length])

  useEffect(() => {
    if (activeIndex === null) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeBtnRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close()
      } else if (event.key === "ArrowRight") {
        showNext()
      } else if (event.key === "ArrowLeft") {
        showPrev()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [activeIndex, close, showNext, showPrev])

  const active = activeIndex !== null ? images[activeIndex] : null

  return (
    <>
      <div className="case-evidence-grid">
        {images.map((image, index) => (
          <figure key={image.src}>
            <button
              type="button"
              className="case-evidence-trigger"
              onClick={() => {
                setZoomed(false)
                setActiveIndex(index)
              }}
              aria-label={`Lihat detail gambar ${index + 1}: ${image.caption || image.name}`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={1600}
                height={900}
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <span className="case-evidence-badge" aria-hidden="true">
                Lihat detail ↗
              </span>
            </button>
            <figcaption>
              <span>{String(index + 1).padStart(2, "0")}</span>
              {image.caption || image.name}
            </figcaption>
          </figure>
        ))}
      </div>

      {active && activeIndex !== null && (
        <div
          className="case-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail visual ${projectTitle}`}
          onClick={close}
        >
          <div
            className="case-lightbox-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="case-lightbox-topbar">
              <div className="case-lightbox-meta">
                <span className="case-lightbox-counter">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(images.length).padStart(2, "0")}
                </span>
                <span className="case-lightbox-title">{projectTitle}</span>
              </div>
              <div className="case-lightbox-actions">
                <button
                  type="button"
                  onClick={() => setZoomed((current) => !current)}
                >
                  {zoomed ? "Fit layar" : "Perbesar"}
                </button>
                <a href={active.src} target="_blank" rel="noreferrer">
                  Buka asli ↗
                </a>
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="case-lightbox-close"
                  aria-label="Tutup pratinjau"
                  onClick={close}
                >
                  Tutup ✕
                </button>
              </div>
            </div>

            <div className="case-lightbox-body">
              {images.length > 1 && (
                <button
                  type="button"
                  className="case-lightbox-nav case-lightbox-nav--prev"
                  aria-label="Gambar sebelumnya"
                  onClick={showPrev}
                >
                  ←
                </button>
              )}
              <div
                className={`case-lightbox-stage ${
                  zoomed ? "case-lightbox-stage--zoomed" : ""
                }`}
              >
                {/* Native img preserves exact natural aspect ratio inside lightbox */}
                <img
                  src={active.src}
                  alt={active.alt}
                  onClick={() => setZoomed((current) => !current)}
                />
              </div>
              {images.length > 1 && (
                <button
                  type="button"
                  className="case-lightbox-nav case-lightbox-nav--next"
                  aria-label="Gambar berikutnya"
                  onClick={showNext}
                >
                  →
                </button>
              )}
            </div>

            <div className="case-lightbox-footer">
              <p>{active.caption || active.name}</p>
              <span className="case-lightbox-hint">
                {images.length > 1 ? "← / → navigasi · " : ""}Klik gambar untuk
                zoom · Esc tutup
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

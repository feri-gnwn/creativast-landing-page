"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { IconClose } from "./Icons"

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
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  const close = useCallback(() => {
    setActiveIndex(null)
  }, [])

  const showPrev = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null || images.length <= 1) return current
      return (current - 1 + images.length) % images.length
    })
  }, [images.length])

  const showNext = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null || images.length <= 1) return current
      return (current + 1) % images.length
    })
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
      <div
        className="case-evidence-stack"
        aria-label={`Galeri ${projectTitle}`}
      >
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            className="case-evidence-slide"
            onClick={() => setActiveIndex(index)}
            aria-label={`Perbesar gambar ${index + 1}: ${image.caption || image.name}`}
          >
            <img
              src={image.src}
              alt={image.alt}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
            />
          </button>
        ))}
      </div>

      {active && (
        <div
          className="case-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={active.alt}
          onClick={close}
        >
          <button
            ref={closeBtnRef}
            type="button"
            className="case-lightbox-close"
            aria-label="Tutup foto"
            onClick={(event) => {
              event.stopPropagation()
              close()
            }}
          >
            <IconClose size={20} />
          </button>
          <img
            className="case-lightbox-image"
            src={active.src}
            alt={active.alt}
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}

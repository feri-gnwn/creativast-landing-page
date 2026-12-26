import type { Metadata } from "next"
import { Fragment } from "react"
import { IconArrowUpRight } from "@/components/Icons"
import Logo from "@/components/Logo"
import PortfolioToolbar from "@/components/PortfolioToolbar"
import ProjectVisual from "@/components/ProjectVisual"
import SectionLabel from "@/components/SectionLabel"
import { projectImageUrl } from "@/lib/content"
import { getSiteContent } from "@/lib/content-server"
import { absoluteUrl } from "@/lib/site"

export const metadata: Metadata = {
  title: "Portfolio PDF",
  description:
    "Portofolio digital landscape dari studi kasus pilihan Creativast.",
  alternates: {
    canonical: "/portfolio",
  },
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size))
  }
  return chunks
}

export default async function PortfolioPage() {
  const content = await getSiteContent()

  return (
    <main className="portfolio-document">
      <PortfolioToolbar />
      <section className="portfolio-cover print-sheet">
        <Logo light />
        <div className="portfolio-cover-body">
          <SectionLabel light>SELECTED WORK</SectionLabel>
          <h1>
            {content.heroHeadline} <span>{content.heroHighlight}</span>
          </h1>
          <p>{content.heroDescription}</p>
        </div>
        <div className="portfolio-cover-meta">
          <a href={`mailto:${content.email}`}>{content.email}</a>
          <a href={absoluteUrl("/")} target="_blank" rel="noreferrer">
            Creativast portfolio
          </a>
        </div>
      </section>
      {content.projects.map((project) => {
        const projectUrl = absoluteUrl(`/work/${project.slug}`)
        const galleryImages = (project.images ?? [])
          .map((image, index) => {
            const src = projectImageUrl(image.path)
            if (!src) return null
            return {
              src,
              caption: image.caption?.trim() ?? "",
              alt: image.caption || `${project.title} visual ${index + 1}`,
            }
          })
          .filter(
            (item): item is { src: string; caption: string; alt: string } =>
              item !== null,
          )
        const gallerySlides = chunkArray(galleryImages, 2)

        return (
          <Fragment key={project.id ?? project.slug}>
            <section className="portfolio-project print-sheet">
              <div className="portfolio-project-title">
                <SectionLabel>
                  {project.number} / {project.category}
                </SectionLabel>
                <h2>{project.title}</h2>
                <p>{project.summary}</p>
                <a
                  className="portfolio-project-link"
                  href={projectUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>Lihat studi kasus</span>
                  <IconArrowUpRight size={14} />
                </a>
              </div>
              <ProjectVisual project={project} priority />
              <div className="portfolio-project-grid">
                <div>
                  <span>PROBLEM</span>
                  <p>{project.problem}</p>
                </div>
                <div>
                  <span>PROSES</span>
                  <p>{project.process}</p>
                </div>
                <div>
                  <span>SOLUSI</span>
                  <p>{project.solution}</p>
                </div>
                <div>
                  <span>IMPACT</span>
                  <p>{project.impact}</p>
                </div>
              </div>
            </section>

            {gallerySlides.map((slide, slideIndex) => (
              <section
                className="portfolio-gallery-sheet print-sheet"
                key={`${project.id ?? project.slug}-gallery-${slideIndex}`}
              >
                <div className="portfolio-gallery-header">
                  <div>
                    <SectionLabel>
                      {project.number} / GALERI PROYEK
                      {gallerySlides.length > 1
                        ? ` (${slideIndex + 1}/${gallerySlides.length})`
                        : ""}
                    </SectionLabel>
                    <h3>{project.title}</h3>
                  </div>
                  <a
                    className="portfolio-project-link portfolio-project-link--subtle"
                    href={projectUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>Buka proyek</span>
                    <IconArrowUpRight size={13} />
                  </a>
                </div>
                <div
                  className={`portfolio-gallery-grid ${
                    slide.length === 1 ? "portfolio-gallery-grid--single" : ""
                  }`}
                >
                  {slide.map((image) => (
                    <figure className="portfolio-gallery-item" key={image.src}>
                      <div className="portfolio-gallery-frame">
                        <img
                          src={image.src}
                          alt={image.alt}
                          loading="eager"
                          decoding="sync"
                        />
                      </div>
                      {image.caption && <figcaption>{image.caption}</figcaption>}
                    </figure>
                  ))}
                </div>
              </section>
            ))}
          </Fragment>
        )
      })}
    </main>
  )
}

import type { Metadata } from "next"
import Logo from "@/components/Logo"
import PortfolioToolbar from "@/components/PortfolioToolbar"
import ProjectVisual from "@/components/ProjectVisual"
import SectionLabel from "@/components/SectionLabel"
import { getSiteContent } from "@/lib/content-server"

export const metadata: Metadata = {
  title: "Portfolio PDF",
  description:
    "Versi cetak landscape dari studi kasus pilihan Creativast.",
  alternates: {
    canonical: "/portfolio",
  },
}

export default async function PortfolioPage() {
  const content = await getSiteContent()

  return (
    <main className="portfolio-document">
      <PortfolioToolbar />
      <section className="portfolio-cover print-sheet">
        <Logo light />
        <div>
          <SectionLabel light>SELECTED WORK · 2025</SectionLabel>
          <h1>
            {content.heroHeadline} <span>{content.heroHighlight}</span>
          </h1>
          <p>{content.heroDescription}</p>
        </div>
        <div className="portfolio-cover-meta">
          <span>{content.email}</span>
          <span>Creativast portfolio</span>
        </div>
      </section>
      {content.projects.map((project) => (
        <section
          className="portfolio-project print-sheet"
          key={project.id ?? project.slug}
        >
          <div className="portfolio-project-title">
            <SectionLabel>
              {project.number} / {project.category}
            </SectionLabel>
            <h2>{project.title}</h2>
            <p>{project.summary}</p>
          </div>
          <ProjectVisual project={project} />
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
      ))}
    </main>
  )
}

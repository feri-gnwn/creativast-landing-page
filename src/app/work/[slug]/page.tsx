import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import AnalyticsTracker from "@/components/AnalyticsTracker"
import CaseHeader from "@/components/CaseHeader"
import Footer from "@/components/Footer"
import ProjectVisual from "@/components/ProjectVisual"
import SectionLabel from "@/components/SectionLabel"
import TrackedLink from "@/components/TrackedLink"
import { projectImageUrl } from "@/lib/content"
import { getSiteContent } from "@/lib/content-server"

type CaseStudyPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const content = await getSiteContent()
  return content.projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({
  params,
}: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params
  const content = await getSiteContent()
  const project = content.projects.find((item) => item.slug === slug)

  if (!project) {
    return { title: "Studi kasus tidak ditemukan" }
  }

  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: `${project.title} | Creativast`,
      description: project.summary,
      type: "article",
    },
  }
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params
  const content = await getSiteContent()
  const project = content.projects.find((item) => item.slug === slug)

  if (!project) {
    notFound()
  }

  return (
    <main className="case-page">
      <AnalyticsTracker event="project_view" />
      <CaseHeader />
      <section className="case-hero">
        <div className="case-hero-copy">
          <SectionLabel>
            {project.number} / {project.category}
          </SectionLabel>
          <h1>{project.title}</h1>
          <p>{project.summary}</p>
        </div>
        <ProjectVisual project={project} />
      </section>

      <section className="case-detail">
        <div className="case-detail-intro">
          <SectionLabel>CASE STUDY</SectionLabel>
          <h2>
            Dari persoalan yang kabur menuju keputusan yang lebih jelas.
          </h2>
        </div>
        <div className="case-flow case-flow--detail">
          <div>
            <span>01 / PROBLEM</span>
            <h3>Memahami hambatan sebenarnya</h3>
            <p>{project.problem}</p>
          </div>
          <div>
            <span>02 / PROSES</span>
            <h3>Menguji sebelum memoles</h3>
            <p>{project.process}</p>
          </div>
          <div>
            <span>03 / SOLUSI</span>
            <h3>Membuat alur terasa masuk akal</h3>
            <p>{project.solution}</p>
          </div>
          <div>
            <span>04 / IMPACT</span>
            <h3>Mengukur perubahan secara jujur</h3>
            <p>{project.impact}</p>
          </div>
        </div>
        {!!project.images?.length && (
          <div className="case-evidence">
            <div className="case-evidence-heading">
              <SectionLabel>VISUAL EVIDENCE</SectionLabel>
              <h2>Bukti proses dan hasil desain.</h2>
            </div>
            <div className="case-evidence-grid">
              {project.images.map((image, index) => {
                const src = projectImageUrl(image.path)
                if (!src) return null
                return (
                  <figure key={image.path}>
                    <Image
                      src={src}
                      alt={
                        image.caption || `${project.title} visual ${index + 1}`
                      }
                      width={1200}
                      height={750}
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <figcaption>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      {image.caption || image.name}
                    </figcaption>
                  </figure>
                )
              })}
            </div>
          </div>
        )}
      </section>

      <section className="case-next">
        <SectionLabel>TERTARIK DENGAN PENDEKATAN INI?</SectionLabel>
        <h2>Mari membahas masalah yang sedang Anda hadapi.</h2>
        <TrackedLink
          className="primary-cta primary-cta--dark"
          href={`mailto:${content.email}?subject=Diskusi studi kasus ${project.title}`}
          event="contact_click"
        >
          Mulai percakapan <span>↗</span>
        </TrackedLink>
      </section>

      <Footer content={content} />
    </main>
  )
}

import type { Metadata } from "next"
import { notFound } from "next/navigation"
import AnalyticsTracker from "@/components/AnalyticsTracker"
import CaseEvidenceGallery, {
  type GalleryImage,
} from "@/components/CaseEvidenceGallery"
import CaseHeader from "@/components/CaseHeader"
import Footer from "@/components/Footer"
import { IconArrowUpRight } from "@/components/Icons"
import JsonLd from "@/components/JsonLd"
import ProjectVisual from "@/components/ProjectVisual"
import SectionLabel from "@/components/SectionLabel"
import TrackedLink from "@/components/TrackedLink"
import { projectImageUrl } from "@/lib/content"
import { getSiteContent } from "@/lib/content-server"
import { absoluteUrl, SITE_NAME } from "@/lib/site"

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

  const cover = project.images?.[0]
  const coverUrl = cover ? projectImageUrl(cover.path) : ""
  const canonicalPath = `/work/${project.slug}`

  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${project.title} | ${SITE_NAME}`,
      description: project.summary,
      url: canonicalPath,
      type: "article",
      images: coverUrl
        ? [{ url: coverUrl, alt: cover?.caption || project.title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | ${SITE_NAME}`,
      description: project.summary,
      images: coverUrl ? [coverUrl] : undefined,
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

  const galleryImages: GalleryImage[] = (project.images ?? [])
    .map((image, index) => {
      const src = projectImageUrl(image.path)
      if (!src) return null
      return {
        src,
        name: image.name,
        caption: image.caption,
        alt: image.caption || `${project.title} visual ${index + 1}`,
      }
    })
    .filter((item): item is GalleryImage => item !== null)

  const cover = project.images?.[0]
  const coverUrl = cover ? projectImageUrl(cover.path) : ""
  const pageUrl = absoluteUrl(`/work/${project.slug}`)
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        name: project.title,
        headline: project.title,
        description: project.summary,
        url: pageUrl,
        image: coverUrl || undefined,
        genre: project.category,
        author: {
          "@type": "Person",
          name: SITE_NAME,
          url: absoluteUrl("/"),
        },
        dateModified: project.updatedAt,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Beranda",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Karya",
            item: absoluteUrl("/#karya"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.title,
            item: pageUrl,
          },
        ],
      },
    ],
  }

  return (
    <main className="case-page">
      <JsonLd data={jsonLd} />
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
        <ProjectVisual project={project} priority />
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
        {galleryImages.length > 0 && (
          <div className="case-evidence">
            <div className="case-evidence-heading">
              <SectionLabel>VISUAL EVIDENCE</SectionLabel>
              <h2>Bukti proses dan hasil desain.</h2>
            </div>
            <CaseEvidenceGallery
              images={galleryImages}
              projectTitle={project.title}
            />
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
          Mulai percakapan{" "}
          <span>
            <IconArrowUpRight size={18} />
          </span>
        </TrackedLink>
      </section>

      <Footer content={content} />
    </main>
  )
}

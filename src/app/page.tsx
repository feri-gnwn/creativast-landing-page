import type { Metadata } from "next"
import Link from "next/link"
import AnalyticsTracker from "@/components/AnalyticsTracker"
import Footer from "@/components/Footer"
import Header from "@/components/Header"
import { IconArrowDown, IconArrowUpRight } from "@/components/Icons"
import JsonLd from "@/components/JsonLd"
import Principles from "@/components/Principles"
import ProjectVisual from "@/components/ProjectVisual"
import SectionLabel from "@/components/SectionLabel"
import TrackedLink from "@/components/TrackedLink"
import { getSiteContent } from "@/lib/content-server"
import {
  absoluteUrl,
  DEFAULT_SEO_DESCRIPTION,
  DEFAULT_SEO_TITLE,
  getSiteUrl,
  SITE_NAME,
} from "@/lib/site"

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent()
  const description = content.heroDescription || DEFAULT_SEO_DESCRIPTION

  return {
    title: DEFAULT_SEO_TITLE,
    description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title: DEFAULT_SEO_TITLE,
      description,
      url: "/",
      type: "website",
      locale: "id_ID",
      siteName: SITE_NAME,
    },
    twitter: {
      card: "summary_large_image",
      title: DEFAULT_SEO_TITLE,
      description,
    },
  }
}

export default async function HomePage() {
  const content = await getSiteContent()
  const siteUrl = getSiteUrl()
  const sameAs = [content.linkedin, content.behance].filter(
    (url) => url && (url.startsWith("https://") || url.startsWith("http://")),
  )

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": absoluteUrl("/#website"),
        url: siteUrl,
        name: SITE_NAME,
        description: content.heroDescription || DEFAULT_SEO_DESCRIPTION,
        inLanguage: "id-ID",
      },
      {
        "@type": "Person",
        "@id": absoluteUrl("/#person"),
        name: SITE_NAME,
        jobTitle: "Product Designer",
        url: siteUrl,
        email: content.email ? `mailto:${content.email}` : undefined,
        sameAs: sameAs.length > 0 ? sameAs : undefined,
      },
    ],
  }

  return (
    <main>
      <JsonLd data={jsonLd} />
      <AnalyticsTracker event="page_view" />
      <Header whatsapp={content.whatsapp} />
      <section className="hero">
        <div className="hero-pattern" aria-hidden="true" />
        <div className="hero-content">
          <SectionLabel light>{content.heroLabel}</SectionLabel>
          <h1>
            {content.heroHeadline}{" "}
            <span className="highlight">{content.heroHighlight}</span>
          </h1>
          <p className="hero-copy">{content.heroDescription}</p>
          <a className="primary-cta" href="#karya">
            Lihat proses saya{" "}
            <span>
              <IconArrowDown size={18} />
            </span>
          </a>
        </div>
        <div className="hero-note">
          <span>Berbasis di Indonesia</span>
          <span>Tersedia untuk kolaborasi terpilih</span>
        </div>
      </section>

      <section className="section about" id="tentang">
        <div className="about-intro">
          <SectionLabel>01 / CARA BERPIKIR</SectionLabel>
          <h2>
            {content.aboutHeadline}
            <br />
            <span>{content.aboutAccent}</span>
          </h2>
        </div>
        <div className="about-grid">
          <div className="about-statement">
            <p>{content.aboutBody}</p>
            <p>{content.aboutSecondary}</p>
          </div>
          <div className="leadership-card">
            <div className="motif-spark" aria-hidden="true">
              <img src="/assets/42722.svg" alt="" width={120} height={120} />
            </div>
            <SectionLabel light>LEADERSHIP IN PRACTICE</SectionLabel>
            <h3>Menyatukan orang, bukan hanya piksel.</h3>
            <p>
              Pengalaman memimpin tim dan event teknologi mengajarkan saya untuk
              menjaga visi tetap jelas, mendengar perspektif berbeda, dan
              menerjemahkan keputusan desain agar dapat dieksekusi developer.
            </p>
            <div className="leadership-stats">
              <div>
                <strong>12+</strong>
                <span>inisiatif & event</span>
              </div>
              <div>
                <strong>40+</strong>
                <span>kolaborator lintas peran</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section showcase" id="karya">
        <div className="section-heading">
          <div>
            <SectionLabel>02 / CREATIVAST SHOWCASE</SectionLabel>
            <h2>{content.showcaseHeadline}</h2>
          </div>
          <p>{content.showcaseDescription}</p>
        </div>
        <div className="projects">
          {content.projects.map((project) => (
            <Link
              className="project-card"
              href={`/work/${project.slug}`}
              key={project.id ?? project.slug}
            >
              <ProjectVisual project={project} />
              <div className="project-content">
                <SectionLabel>
                  {project.number} / {project.category}
                </SectionLabel>
                <h3>{project.title}</h3>
                <p className="project-summary">{project.summary}</p>
                <span className="project-link">
                  Lihat studi kasus{" "}
                  <i>
                    <IconArrowUpRight size={14} />
                  </i>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Principles />

      <section className="final-cta">
        <div className="final-cta-mark" aria-hidden="true">
          <img src="/assets/d1986.svg" alt="" width={64} height={64} />
        </div>
        <SectionLabel>ADA MASALAH YANG PERLU DIURAI?</SectionLabel>
        <h2>{content.finalHeadline}</h2>
        <p>{content.finalDescription}</p>
        <TrackedLink
          className="primary-cta primary-cta--dark"
          href={`${content.whatsapp}?text=${encodeURIComponent("Halo, ingin bekerja sama dengan Creativast")}`}
          target="_blank"
          rel="noreferrer"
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

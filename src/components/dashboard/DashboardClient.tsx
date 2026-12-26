"use client"

import Link from "next/link"
import { useEffect, useState, type ChangeEvent } from "react"
import {
  IconArrowDown,
  IconArrowRight,
  IconArrowUp,
  IconArrowUpRight,
  IconPlus,
} from "@/components/Icons"
import {
  deleteProjectImage,
  fetchAnalytics,
  saveContent,
  uploadCv,
  uploadProjectImage,
  type AnalyticsPayload,
} from "@/lib/api-client"
import {
  PROJECT_VISUAL_THEMES,
  projectImageUrl,
  renumberProjects,
  type Project,
  type ProjectImage,
  type SiteContent,
} from "@/lib/content"

type EditableProject = Project & { _key: string }
type EditableContent = Omit<SiteContent, "projects"> & {
  projects: EditableProject[]
}

const tabs = [
  "Overview",
  "Landing",
  "Projects",
  "Contact",
  "CV",
  "Analytics",
] as const

type TabName = (typeof tabs)[number]

function toEditable(content: SiteContent): EditableContent {
  return {
    ...content,
    projects: content.projects.map((project, index) => ({
      ...structuredClone(project),
      _key: project.id ?? `existing-${index}-${project.slug}`,
    })),
  }
}

function toSiteContent(draft: EditableContent): SiteContent {
  return {
    ...draft,
    projects: draft.projects.map(({ _key: _ignored, ...project }) => project),
  }
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
  type = "text",
}: {
  label: string
  value: string
  onChange: (value: string) => void
  multiline?: boolean
  type?: string
}) {
  return (
    <label className="cms-field">
      <span>{label}</span>
      {multiline ? (
        <textarea
          value={value}
          rows={4}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  )
}

export default function DashboardClient({
  content,
  onChange,
  onLogout,
}: {
  content: SiteContent
  onChange: (content: SiteContent) => void
  onLogout: () => void
}) {
  const [draft, setDraft] = useState<EditableContent>(() => toEditable(content))
  const [tab, setTab] = useState<TabName>("Overview")
  const [status, setStatus] = useState("")
  const [saving, setSaving] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null)

  useEffect(() => {
    if (tab === "Analytics" || tab === "Overview") {
      fetchAnalytics()
        .then(setAnalytics)
        .catch(() => setAnalytics(null))
    }
  }, [tab])

  function update<K extends keyof Omit<EditableContent, "projects">>(
    key: K,
    value: EditableContent[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function updateProject<K extends keyof Project>(
    index: number,
    key: K,
    value: Project[K],
  ) {
    setDraft((current) => {
      const projects = current.projects.map((item, i) =>
        i === index ? { ...item, [key]: value } : item,
      )
      return { ...current, projects }
    })
  }

  function addProject() {
    const suffix = Date.now().toString().slice(-6)
    const nextProject: EditableProject = {
      _key: `new-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      number: String(draft.projects.length + 1).padStart(2, "0"),
      slug: `proyek-${suffix}`,
      category: "PRODUCT DESIGN",
      title: "Proyek baru",
      summary: "",
      problem: "",
      process: "",
      solution: "",
      impact: "",
      className:
        PROJECT_VISUAL_THEMES[
          draft.projects.length % PROJECT_VISUAL_THEMES.length
        ],
      images: [],
    }
    setDraft((current) => ({
      ...current,
      projects: [...current.projects, nextProject],
    }))
    setStatus(
      "Proyek baru ditambahkan. Lengkapi konten lalu simpan untuk menerbitkan.",
    )
  }

  function moveProject(index: number, direction: -1 | 1) {
    const destination = index + direction
    if (destination < 0 || destination >= draft.projects.length) return
    setDraft((current) => {
      const projects = [...current.projects]
      const [moved] = projects.splice(index, 1)
      projects.splice(destination, 0, moved)
      const renumbered = renumberProjects(projects).map((item, i) => ({
        ...item,
        _key: projects[i]._key,
      }))
      return { ...current, projects: renumbered }
    })
    setStatus("Urutan proyek diperbarui. Simpan untuk menerbitkan.")
  }

  async function removeProject(index: number) {
    const project = draft.projects[index]
    const confirmed = window.confirm(
      `Hapus "${project.title}" beserta semua gambar proyeknya? Tindakan ini tidak dapat dibatalkan.`,
    )
    if (!confirmed) return

    setStatus("Menghapus proyek…")
    try {
      await Promise.all(
        (project.images ?? []).map((image) =>
          deleteProjectImage(image.path).catch(() => undefined),
        ),
      )
      const remaining = draft.projects.filter((_, i) => i !== index)
      const nextProjects = renumberProjects(remaining).map((item, i) => ({
        ...item,
        _key: remaining[i]._key,
      }))
      const nextDraft: EditableContent = { ...draft, projects: nextProjects }
      setDraft(nextDraft)
      const saved = await saveContent(toSiteContent(nextDraft))
      setDraft(toEditable(saved))
      onChange(saved)
      setStatus("Proyek dan asetnya berhasil dihapus.")
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Gagal menghapus.")
    }
  }

  async function save() {
    setSaving(true)
    setStatus("")
    try {
      const saved = await saveContent(toSiteContent(draft))
      setDraft(toEditable(saved))
      onChange(saved)
      setStatus("Semua perubahan sudah dipublikasikan.")
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Gagal menyimpan.")
    } finally {
      setSaving(false)
    }
  }

  async function handleCv(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setStatus("Mengunggah CV…")
    try {
      const meta = await uploadCv(file)
      const nextDraft: EditableContent = { ...draft, cvFileName: meta.name }
      setDraft(nextDraft)
      const saved = await saveContent(toSiteContent(nextDraft))
      setDraft(toEditable(saved))
      onChange(saved)
      setStatus(`${meta.name} berhasil diunggah dan diterbitkan.`)
      event.target.value = ""
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "CV gagal diunggah.")
    }
  }

  async function handleProjectImages(
    index: number,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const files = Array.from(event.target.files ?? [])
    if (!files.length) return
    setStatus(`Mengunggah ${files.length} gambar…`)
    try {
      const uploaded: ProjectImage[] = []
      for (const file of files) {
        uploaded.push(await uploadProjectImage(file, draft.projects[index].slug))
      }
      const nextProjects = draft.projects.map((item, i) =>
        i === index
          ? { ...item, images: [...(item.images ?? []), ...uploaded] }
          : item,
      )
      const nextDraft: EditableContent = { ...draft, projects: nextProjects }
      setDraft(nextDraft)
      const saved = await saveContent(toSiteContent(nextDraft))
      setDraft(toEditable(saved))
      onChange(saved)
      setStatus(`${files.length} gambar berhasil diterbitkan.`)
      event.target.value = ""
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Upload gagal.")
    }
  }

  async function removeProjectImage(index: number, imageIndex: number) {
    const image = draft.projects[index].images?.[imageIndex]
    if (!image) return
    setStatus("Menghapus gambar…")
    try {
      await deleteProjectImage(image.path)
      const nextProjects = draft.projects.map((item, i) =>
        i === index
          ? {
              ...item,
              images: (item.images ?? []).filter((_, j) => j !== imageIndex),
            }
          : item,
      )
      const nextDraft: EditableContent = { ...draft, projects: nextProjects }
      setDraft(nextDraft)
      const saved = await saveContent(toSiteContent(nextDraft))
      setDraft(toEditable(saved))
      onChange(saved)
      setStatus("Gambar dihapus.")
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Gagal menghapus.")
    }
  }

  const totals = analytics?.totals ?? {}
  const views = Number(totals.page_view ?? 0)
  const overviewDays = (analytics?.days ?? []).slice(-14)
  const overviewMax = Math.max(
    1,
    ...overviewDays.map(
      (day) => Number(day.page_view ?? 0) + Number(day.project_view ?? 0),
    ),
  )

  return (
    <main className="dashboard dashboard--cms">
      <aside className="dashboard-sidebar">
        <Link
          className="logo logo--light"
          href="/"
          aria-label="Creativast, kembali ke beranda"
        >
          <img src="/assets/83f62.svg" alt="Creativast" width={160} height={36} />
        </Link>
        <button
          type="button"
          className="dashboard-menu-toggle"
          onClick={() => setNavOpen((current) => !current)}
          aria-label={navOpen ? "Tutup menu dashboard" : "Buka menu dashboard"}
          aria-expanded={navOpen}
        >
          <span />
          <span />
        </button>
        <nav
          className={navOpen ? "dashboard-nav--open" : ""}
          aria-label="Navigasi dashboard"
        >
          {tabs.map((item) => (
            <button
              type="button"
              className={tab === item ? "active" : ""}
              key={item}
              onClick={() => {
                setTab(item)
                setNavOpen(false)
              }}
            >
              {item}
            </button>
          ))}
          <Link
            className="dashboard-nav-secondary"
            href="/"
            target="_blank"
            rel="noreferrer"
          >
            Lihat portfolio <IconArrowUpRight size={13} />
          </Link>
          <button
            type="button"
            className="dashboard-nav-secondary dashboard-nav-logout"
            onClick={onLogout}
          >
            Keluar
          </button>
        </nav>
        <div className="sidebar-bottom">
          <Link href="/" target="_blank" rel="noreferrer">
            Lihat portfolio <IconArrowUpRight size={13} />
          </Link>
          <button type="button" onClick={onLogout}>
            Keluar
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">CREATIVAST CMS</p>
            <h1>{tab}</h1>
          </div>
          <div className="dashboard-actions">
            {status && <span>{status}</span>}
            <button type="button" onClick={save} disabled={saving}>
              {saving ? "Menyimpan…" : "Simpan & terbitkan"}
            </button>
          </div>
        </header>

        {tab === "Overview" && (
          <>
            <section className="metric-grid">
              <div className="metric-card">
                <span>PAGE VIEWS</span>
                <strong>{views.toLocaleString("id-ID")}</strong>
                <small>Data kunjungan aktual</small>
              </div>
              <div className="metric-card">
                <span>PROJECT VIEWS</span>
                <strong>{Number(totals.project_view ?? 0)}</strong>
                <small>Detail studi kasus dibuka</small>
              </div>
              <div className="metric-card">
                <span>DOWNLOADS</span>
                <strong>
                  {Number(totals.cv_download ?? 0) +
                    Number(totals.portfolio_download ?? 0)}
                </strong>
                <small>CV dan portfolio</small>
              </div>
            </section>
            <section className="overview-chart-card">
              <div className="overview-chart-heading">
                <div>
                  <p className="eyebrow">LAST 14 DAYS</p>
                  <h2>Portfolio activity</h2>
                  <p>Kunjungan landing page dan pembukaan detail studi kasus.</p>
                </div>
                <div className="overview-chart-legend">
                  <span>
                    <i className="legend-page" /> Page views
                  </span>
                  <span>
                    <i className="legend-project" /> Project views
                  </span>
                </div>
              </div>
              <div className="overview-chart">
                {overviewDays.map((day) => {
                  const pageViews = Number(day.page_view ?? 0)
                  const projectViews = Number(day.project_view ?? 0)
                  return (
                    <div className="overview-chart-day" key={day.date}>
                      <div className="overview-bars">
                        <i
                          className="overview-bar overview-bar--page"
                          style={{
                            height: `${Math.max(
                              pageViews ? 5 : 0,
                              (pageViews / overviewMax) * 100,
                            )}%`,
                          }}
                          title={`${pageViews} page views`}
                        />
                        <i
                          className="overview-bar overview-bar--project"
                          style={{
                            height: `${Math.max(
                              projectViews ? 5 : 0,
                              (projectViews / overviewMax) * 100,
                            )}%`,
                          }}
                          title={`${projectViews} project views`}
                        />
                      </div>
                      <span>{day.date.slice(5)}</span>
                    </div>
                  )
                })}
                {!overviewDays.length && (
                  <div className="overview-chart-empty">
                    <strong>Belum ada data aktivitas</strong>
                    <span>
                      Chart akan terisi setelah portfolio mulai dikunjungi.
                    </span>
                  </div>
                )}
              </div>
            </section>
            <section className="cms-welcome">
              <div>
                <p className="eyebrow">QUICK START</p>
                <h2>Kelola portfolio tanpa menyentuh kode.</h2>
                <p>
                  Perbarui pesan utama, detail proyek, tautan kontak, dan CV.
                  Semua perubahan diterbitkan langsung ke landing page.
                </p>
              </div>
              <div className="cms-shortcuts">
                {(["Landing", "Projects", "Contact", "CV"] as const).map(
                  (item) => (
                    <button
                      type="button"
                      key={item}
                      onClick={() => setTab(item)}
                    >
                      Edit {item}{" "}
                      <span>
                        <IconArrowRight size={14} />
                      </span>
                    </button>
                  ),
                )}
              </div>
            </section>
          </>
        )}

        {tab === "Landing" && (
          <section className="cms-panel">
            <div className="cms-panel-heading">
              <div>
                <p className="eyebrow">PUBLIC CONTENT</p>
                <h2>Konten landing page</h2>
              </div>
              <p>Perubahan baru tampil publik setelah disimpan.</p>
            </div>
            <div className="cms-form-grid">
              <Field
                label="Label hero"
                value={draft.heroLabel}
                onChange={(value) => update("heroLabel", value)}
              />
              <Field
                label="Headline utama"
                value={draft.heroHeadline}
                onChange={(value) => update("heroHeadline", value)}
              />
              <Field
                label="Kata sorotan"
                value={draft.heroHighlight}
                onChange={(value) => update("heroHighlight", value)}
              />
              <Field
                label="Deskripsi hero"
                value={draft.heroDescription}
                multiline
                onChange={(value) => update("heroDescription", value)}
              />
              <Field
                label="Headline about"
                value={draft.aboutHeadline}
                onChange={(value) => update("aboutHeadline", value)}
              />
              <Field
                label="Headline about — sorotan"
                value={draft.aboutAccent}
                onChange={(value) => update("aboutAccent", value)}
              />
              <Field
                label="Paragraf about"
                value={draft.aboutBody}
                multiline
                onChange={(value) => update("aboutBody", value)}
              />
              <Field
                label="Paragraf pendukung"
                value={draft.aboutSecondary}
                multiline
                onChange={(value) => update("aboutSecondary", value)}
              />
              <Field
                label="Headline showcase"
                value={draft.showcaseHeadline}
                onChange={(value) => update("showcaseHeadline", value)}
              />
              <Field
                label="Deskripsi showcase"
                value={draft.showcaseDescription}
                multiline
                onChange={(value) => update("showcaseDescription", value)}
              />
              <Field
                label="Final CTA"
                value={draft.finalHeadline}
                onChange={(value) => update("finalHeadline", value)}
              />
              <Field
                label="Deskripsi final CTA"
                value={draft.finalDescription}
                multiline
                onChange={(value) => update("finalDescription", value)}
              />
            </div>
          </section>
        )}

        {tab === "Projects" && (
          <section className="cms-projects">
            <div className="project-list-toolbar">
              <div>
                <p className="eyebrow">PROJECT COLLECTION</p>
                <h2>Kelola studi kasus</h2>
                <p>
                  {draft.projects.length} proyek · urutan di sini sama dengan
                  urutan pada showcase.
                </p>
              </div>
              <button type="button" onClick={addProject}>
                <IconPlus size={14} />
                <span>Tambah proyek</span>
              </button>
            </div>
            {draft.projects.map((project, index) => (
              <article
                className="cms-panel cms-project-editor"
                key={project._key}
              >
                <div className="cms-panel-heading">
                  <div>
                    <p className="eyebrow">
                      PROJECT {project.number} · {project.category}
                    </p>
                    <h2>{project.title}</h2>
                  </div>
                  <div className="project-editor-actions">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveProject(index, -1)}
                      aria-label="Pindahkan proyek ke atas"
                    >
                      <IconArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={index === draft.projects.length - 1}
                      onClick={() => moveProject(index, 1)}
                      aria-label="Pindahkan proyek ke bawah"
                    >
                      <IconArrowDown size={14} />
                    </button>
                    <a
                      href={`/work/${project.slug}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Preview <IconArrowUpRight size={13} />
                    </a>
                    <button
                      className="project-delete"
                      type="button"
                      onClick={() => removeProject(index)}
                    >
                      Hapus proyek
                    </button>
                  </div>
                </div>
                <div className="cms-form-grid">
                  <Field
                    label="Judul proyek"
                    value={project.title}
                    onChange={(value) => updateProject(index, "title", value)}
                  />
                  <Field
                    label="Kategori"
                    value={project.category}
                    onChange={(value) => updateProject(index, "category", value)}
                  />
                  <Field
                    label="Slug URL"
                    value={project.slug}
                    onChange={(value) =>
                      updateProject(
                        index,
                        "slug",
                        value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                      )
                    }
                  />
                  <Field
                    label="Ringkasan"
                    value={project.summary}
                    multiline
                    onChange={(value) => updateProject(index, "summary", value)}
                  />
                  <Field
                    label="Problem"
                    value={project.problem}
                    multiline
                    onChange={(value) => updateProject(index, "problem", value)}
                  />
                  <Field
                    label="Proses"
                    value={project.process}
                    multiline
                    onChange={(value) => updateProject(index, "process", value)}
                  />
                  <Field
                    label="Solusi"
                    value={project.solution}
                    multiline
                    onChange={(value) => updateProject(index, "solution", value)}
                  />
                  <Field
                    label="Impact"
                    value={project.impact}
                    multiline
                    onChange={(value) => updateProject(index, "impact", value)}
                  />
                </div>
                <div className="project-evidence-manager">
                  <div className="evidence-manager-heading">
                    <div>
                      <p className="eyebrow">VISUAL EVIDENCE</p>
                      <h3>Gambar proyek</h3>
                      <p>
                        Gambar pertama digunakan sebagai cover showcase. Unggah
                        JPG, PNG, WebP, atau GIF maksimal 8 MB per file.
                      </p>
                    </div>
                    <label className="evidence-upload">
                      Tambah gambar
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        multiple
                        onChange={(event) => handleProjectImages(index, event)}
                      />
                    </label>
                  </div>
                  <div className="evidence-grid">
                    {(project.images ?? []).map((image, imageIndex) => {
                      const src = projectImageUrl(image.path)
                      return (
                        <div className="evidence-editor" key={image.path}>
                          {src && <img src={src} alt={image.caption || image.name} />}
                          <input
                            value={image.caption}
                            placeholder="Caption atau bukti yang ditampilkan"
                            onChange={(event) => {
                              const nextImages = (project.images ?? []).map(
                                (img, j) =>
                                  j === imageIndex
                                    ? { ...img, caption: event.target.value }
                                    : img,
                              )
                              updateProject(index, "images", nextImages)
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => removeProjectImage(index, imageIndex)}
                          >
                            Hapus
                          </button>
                        </div>
                      )
                    })}
                    {!project.images?.length && (
                      <p className="empty-evidence">
                        Belum ada bukti visual untuk proyek ini.
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}

        {tab === "Contact" && (
          <section className="cms-panel">
            <div className="cms-panel-heading">
              <div>
                <p className="eyebrow">LINKS & CONTACT</p>
                <h2>Kontak publik</h2>
              </div>
            </div>
            <div className="cms-form-grid">
              <Field
                type="email"
                label="Email"
                value={draft.email}
                onChange={(value) => update("email", value)}
              />
              <Field
                type="url"
                label="LinkedIn"
                value={draft.linkedin}
                onChange={(value) => update("linkedin", value)}
              />
              <Field
                type="url"
                label="WhatsApp"
                value={draft.whatsapp}
                onChange={(value) => update("whatsapp", value)}
              />
              <Field
                type="url"
                label="Behance"
                value={draft.behance}
                onChange={(value) => update("behance", value)}
              />
            </div>
          </section>
        )}

        {tab === "CV" && (
          <section className="cms-panel cv-manager">
            <div>
              <p className="eyebrow">DOCUMENT MANAGER</p>
              <h2>Curriculum Vitae</h2>
              <p>
                Unggah PDF maksimal 10 MB. File baru otomatis menggantikan versi
                sebelumnya pada menu download di landing page.
              </p>
            </div>
            <label className="cv-upload">
              <span>{draft.cvFileName || "Belum ada CV yang diunggah"}</span>
              <strong>Pilih PDF baru</strong>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleCv}
              />
            </label>
          </section>
        )}

        {tab === "Analytics" && (
          <section className="cms-panel analytics-panel">
            <div className="cms-panel-heading">
              <div>
                <p className="eyebrow">LAST 30 DAYS</p>
                <h2>Aktivitas portfolio</h2>
              </div>
            </div>
            <div className="analytics-summary">
              {[
                ["Page views", totals.page_view],
                ["Project views", totals.project_view],
                ["CV downloads", totals.cv_download],
                ["Portfolio downloads", totals.portfolio_download],
                ["Contact clicks", totals.contact_click],
              ].map(([label, value]) => (
                <div key={String(label)}>
                  <strong>{Number(value ?? 0).toLocaleString("id-ID")}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <div className="analytics-chart">
              {(analytics?.days ?? []).map((day) => {
                const value = Number(day.page_view ?? 0)
                const max = Math.max(
                  1,
                  ...(analytics?.days ?? []).map((item) =>
                    Number(item.page_view ?? 0),
                  ),
                )
                return (
                  <div className="chart-day" key={day.date}>
                    <i
                      style={{ height: `${Math.max(6, (value / max) * 100)}%` }}
                    />
                    <span>{day.date.slice(5)}</span>
                  </div>
                )
              })}
              {!analytics?.days.length && (
                <p>Data akan muncul setelah landing page mulai dikunjungi.</p>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

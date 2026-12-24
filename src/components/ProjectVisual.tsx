import Image from "next/image"
import { projectImageUrl, type Project } from "@/lib/content"

export default function ProjectVisual({
  project,
  priority = false,
}: {
  project: Project
  priority?: boolean
}) {
  const cover = project.images?.[0]
  const coverSrc = cover ? projectImageUrl(cover.path) : ""

  return (
    <div className={project.className}>
      <div className="visual-topline">
        <span>{project.number}</span>
        <span>{project.category}</span>
      </div>
      {cover && coverSrc ? (
        <figure className="project-evidence-cover">
          <Image
            src={coverSrc}
            alt={cover.caption || project.title}
            fill
            priority={priority}
            sizes="(max-width: 960px) 100vw, 50vw"
            style={{ objectFit: "cover" }}
          />
          {cover.caption && <figcaption>{cover.caption}</figcaption>}
        </figure>
      ) : (
        <div className="visual-window">
          <div className="visual-sidebar">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="visual-canvas">
            <div className="visual-heading" />
            <div className="visual-row">
              <i />
              <i />
            </div>
            <div className="visual-row visual-row--small">
              <i />
              <i />
              <i />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

import type { SiteContent } from "@/lib/content"
import Logo from "./Logo"
import TrackedLink from "./TrackedLink"

export default function Footer({ content }: { content: SiteContent }) {
  return (
    <footer className="footer">
      <Logo light />
      <p>Product design with clarity, integrity, and purposeful impact.</p>
      <div className="social-links">
        <TrackedLink
          href={content.linkedin}
          target="_blank"
          rel="noreferrer"
          event="contact_click"
        >
          LinkedIn ↗
        </TrackedLink>
        <TrackedLink href={`mailto:${content.email}`} event="contact_click">
          Email ↗
        </TrackedLink>
        <TrackedLink
          href={content.whatsapp}
          target="_blank"
          rel="noreferrer"
          event="contact_click"
        >
          WhatsApp ↗
        </TrackedLink>
        <a href={content.behance} target="_blank" rel="noreferrer">
          Behance ↗
        </a>
      </div>
      <div className="footer-bottom">
        <span>© 2025 Creativast</span>
        <span>Dirancang dengan niat baik di Indonesia.</span>
      </div>
    </footer>
  )
}

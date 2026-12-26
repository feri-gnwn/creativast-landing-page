import Link from "next/link"
import { IconArrowLeft, IconArrowUpRight } from "@/components/Icons"
import Logo from "@/components/Logo"
import SectionLabel from "@/components/SectionLabel"

export default function NotFound() {
  return (
    <main className="case-page">
      <header className="case-header">
        <Logo />
        <Link className="back-link" href="/">
          <IconArrowLeft size={14} />
          <span>Kembali ke beranda</span>
        </Link>
      </header>
      <section className="final-cta" style={{ paddingTop: "180px", paddingBottom: "140px" }}>
        <SectionLabel>404 / HALAMAN TIDAK DITEMUKAN</SectionLabel>
        <h1>Jalur yang Anda cari tidak tersedia.</h1>
        <p>
          Halaman atau studi kasus mungkin sudah dipindahkan. Kembali ke beranda
          untuk melihat karya terbaru.
        </p>
        <Link className="primary-cta primary-cta--dark" href="/">
          Kembali ke beranda{" "}
          <span>
            <IconArrowUpRight size={18} />
          </span>
        </Link>
      </section>
    </main>
  )
}

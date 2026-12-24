import Link from "next/link"

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      className={`logo ${light ? "logo--light" : ""}`}
      href="/"
      aria-label="Creativast, kembali ke beranda"
    >
      <img
        src={light ? "/assets/83f62.svg" : "/assets/5d330.svg"}
        alt="Creativast"
        width={160}
        height={36}
      />
    </Link>
  )
}

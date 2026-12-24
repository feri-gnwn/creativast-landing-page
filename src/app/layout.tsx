import type { Metadata } from "next"
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google"
import type { ReactNode } from "react"
import "./globals.css"

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://creativast.vercel.app"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Creativast",
    template: "%s | Creativast",
  },
  description:
    "Showcase your design expertise and problem-solving skills with a professional portfolio that highlights your leadership and collaborative projects.",
  icons: {
    icon: [
      { url: "/assets/d1986.svg" },
      { url: "/assets/d1986.svg", media: "(prefers-color-scheme: light)" },
      { url: "/assets/6ea31.svg", media: "(prefers-color-scheme: dark)" },
    ],
  },
  openGraph: {
    title: "Creativast",
    description:
      "Product design with clarity, integrity, and purposeful impact.",
    type: "website",
    locale: "id_ID",
    siteName: "Creativast",
  },
  twitter: {
    card: "summary_large_image",
    title: "Creativast",
    description:
      "Product design with clarity, integrity, and purposeful impact.",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  )
}

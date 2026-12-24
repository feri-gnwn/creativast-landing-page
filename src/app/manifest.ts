import type { MetadataRoute } from "next"
import { DEFAULT_SEO_DESCRIPTION, SITE_NAME } from "@/lib/site"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: DEFAULT_SEO_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#f6f7f8",
    theme_color: "#173f5f",
    icons: [
      {
        src: "/assets/d1986.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  }
}

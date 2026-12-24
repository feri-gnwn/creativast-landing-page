import { NextResponse } from "next/server"
import { getSiteContent } from "@/lib/content-server"

export async function GET() {
  const content = await getSiteContent()
  return NextResponse.json(
    { content },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
      },
    },
  )
}

import { ImageResponse } from "next/og"
import { getSiteContent } from "@/lib/content-server"

export const alt = "Creativast — Product Design Portfolio"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default async function OpenGraphImage() {
  const content = await getSiteContent()

  return new ImageResponse(
    (
      <div
        style={{
          background: "#173f5f",
          color: "#f6f7f8",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
          padding: "72px 84px",
          width: "100%",
        }}
      >
        <div
          style={{
            alignItems: "center",
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              color: "#3caea3",
              display: "flex",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.14em",
            }}
          >
            {content.heroLabel || "PRODUCT DESIGNER · PROBLEM SOLVER"}
          </div>
          <div
            style={{
              background: "#3caea3",
              borderRadius: 999,
              display: "flex",
              height: 16,
              width: 16,
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            maxWidth: 980,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: 68,
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1.05,
            }}
          >
            <span>{content.heroHeadline}&nbsp;</span>
            <span
              style={{
                borderBottom: "8px solid #ed553b",
                color: "#f6d55c",
                paddingBottom: 4,
              }}
            >
              {content.heroHighlight}
            </span>
          </div>

          <div
            style={{
              color: "rgba(246, 247, 248, 0.8)",
              display: "flex",
              fontSize: 26,
              lineHeight: 1.45,
              maxWidth: 880,
            }}
          >
            {content.heroDescription}
          </div>
        </div>

        <div
          style={{
            alignItems: "center",
            borderTop: "1px solid rgba(246, 247, 248, 0.2)",
            display: "flex",
            justifyContent: "space-between",
            paddingTop: 28,
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: "-0.03em",
            }}
          >
            Creativast
          </div>
          <div
            style={{
              color: "rgba(246, 247, 248, 0.72)",
              display: "flex",
              fontSize: 20,
            }}
          >
            Product Design Portfolio · Indonesia
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  )
}

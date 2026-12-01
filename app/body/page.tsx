import { BodyCollections } from "@/components/body-collections"
import { BODY_INTRO, BODY_LINE, introText } from "@/components/collection-intro"

export const metadata = {
  title: "Body — PANDOV",
  // The statement leads the description still, though the page no longer shows it (2026-12-01).
  description: introText([[BODY_LINE], ...BODY_INTRO]),
}

export default function BodyPage() {
  return (
    <>
      {/* The page's title for Google and screen readers, not drawn (2026-11-20, the audit). */}
      <h1 className="sr-only">Body — jewellery by Pandov</h1>
      <BodyCollections />
    </>
  )
}

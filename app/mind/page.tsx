import Image from "next/image"
import Link from "next/link"
import { MIND_INTRO, MIND_LINE, introText } from "@/components/collection-intro"
import { CollectionName, CollectionPage, Heart, SPACE } from "@/components/collection-page"
import { StudiesGallery, STUDIES_END } from "@/components/studies-gallery"
import { MIND_STUDIES } from "@/lib/studies"

export const metadata = {
  title: "Mind — PANDOV",
  // The statement leads the description still, though the page no longer shows it (2026-11-30).
  description: introText([[MIND_LINE], ...MIND_INTRO]),
}

/** Mind, in the Body page's composition (`CollectionPage`, 2026-10-28), on Body's #202020 since 2026-11-21 (the author's asking). */
export default function MindPage() {
  return (
    <>
    {/* The page's title for Google and screen readers, not drawn (2026-11-20, the audit). */}
    <h1 className="sr-only">Mind — sculptural objects by Pandov</h1>
    <CollectionPage theme="dark" intro={MIND_INTRO} end={STUDIES_END}>
      <Heart />
      <CollectionName theme="dark" href="/mind/chess-set" style={{ marginTop: SPACE.name }}>
        Chess Set
      </CollectionName>
      <Link href="/mind/chess-set" style={{ display: "block", width: "100%", maxWidth: 621, marginTop: SPACE.picture }}>
        <Image
          src="/images/mind-chess-set.jpg"
          alt="Chess Set — For Mind"
          width={621}
          height={422}
          style={{ width: "100%", height: "auto", display: "block", cursor: "pointer" }}
          priority
        />
      </Link>
      {/* The studies, under the note and the rule, in the gallery Body's work in progress has (2026-12-01). */}
      <StudiesGallery theme="dark" page="mind" studies={MIND_STUDIES} noun="a study" />
    </CollectionPage>
    </>
  )
}

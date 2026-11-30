import type { Metadata } from "next"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { HeroAnimation } from "@/components/homepage-vechi/hero-animation"
import { ScrollHint } from "@/components/homepage-vechi/scroll-hint"
import { CategoriesSection } from "@/components/homepage-vechi/categories-section"
import { SelectedSection } from "@/components/homepage-vechi/selected-section"
import { MakingSection } from "@/components/homepage-vechi/making-section"
import { RevealOnScrollUp } from "@/components/homepage-vechi/reveal-on-scroll-up"

/**
 * KEPT (2026-11-29): the homepage with the doors, whole, top to foot — the
 * handles, the doors opening on Presence, For Mind coming up over them,
 * Making with its drawing, sun and sea, Selected — as it was on the day
 * "the ground" (`components/terra-hero.tsx`) became the homepage's opening.
 * The author's asking: do not delete it, it may be needed again, and the live
 * homepage's sections (Making first) are going to change, but their
 * animations should stay to hand.
 *
 * So every part of it that belongs to the homepage is a frozen copy in
 * `components/homepage-vechi/` (its own `played-beat.ts` and
 * `making-scene.json` included), and changing the live homepage never moves
 * it. Only what every page shares is shared: the top menu, the footer, the
 * type, and the site's scripts. `public/pandov-fx.js` draws the doors' dust,
 * the O's and the two dimming lines on this address only (`DOORS_PAGE`).
 *
 * Not for Google (a second homepage would compete with the first) and not
 * linked from the site; `app/robots.ts` keeps crawlers off it too. Open it
 * at localhost:3000/homepage-vechi, or beside the homepage with
 * `compara-homepage.bat`.
 */
export const metadata: Metadata = {
  title: "Pandov — the doors (kept)",
  robots: { index: false, follow: false },
}

export default function DoorsHome() {
  return (
    <>
      {/* The page's title for screen readers, not drawn (2026-11-20, the
          audit). First in the page, never between the hero and For Mind's
          section (see the note on ScrollHint below). */}
      <h1 className="sr-only">Pandov — sculptural objects, jewellery and lighting</h1>

      {/* Top menu — grey #888888 logo and links on a dark band. Here it lies
          over the page, hidden, and slides down only when the reader scrolls
          up (2026-11-02), so the page opens on the handles filling the
          screen. See `RevealOnScrollUp`. */}
      <RevealOnScrollUp>
        <Navigation bgColor="#202020" />
      </RevealOnScrollUp>

      <HeroAnimation />

      <CategoriesSection />

      {/* Making, then Selected (2026-11-05, the author's asking): Making's
          dark wood at its foot runs straight on into Selected's #202020. */}
      <MakingSection />

      <SelectedSection />

      <Footer />

      {/* The hint to scroll: the doors come ajar and a line of light runs
          down their seam (2026-11-10; the words "Scroll down" of 2026-11-09
          now only under reduced motion). See `ScrollHint`. It is fixed, so where it stands in
          the page does not matter, but it must NOT go between the hero and
          For Mind's section: the hero takes its next sibling to be For Mind's
          section (`section` in `HeroAnimation`), and with the hint there For
          Mind's chess board came up over the handles on the way back up. */}
      <ScrollHint />
    </>
  )
}

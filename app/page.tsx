import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { TerraHero } from "@/components/terra-hero"
import { CategoriesSection } from "@/components/categories-section"
import { SelectedSection } from "@/components/selected-section"
import { MakingSection } from "@/components/making-section"
import { TitleFade } from "@/components/title-fade"
import { JULIUS, TRACK } from "@/lib/type"

/**
 * The homepage (2026-11-29). It opens on "the ground": the pendants rising
 * out of the cracks of the author's render (`TerraHero`), tried that day at
 * /terra beside the homepage with the doors and kept by the author the same
 * evening. Then For Mind, For Body, For Space (the lamp that goes out and
 * lights as Making's words come up to it, 2026-11-30), Making's dark wood,
 * Selected, and the footer.
 *
 * The homepage with the doors (the handles, Presence, For Mind coming up over
 * them) is kept whole, top to foot, at /homepage-vechi
 * (`app/homepage-vechi/page.tsx`, its parts frozen in
 * `components/homepage-vechi/`), because this page's sections are going to
 * change. Change them here; that copy stays as it was.
 *
 * No title or description of its own: the homepage takes the site's, from
 * `app/layout.tsx`, as it always has.
 *
 * The top menu stands at the top, in its place on every page, over the far
 * wall's dark top, and scrolls away with the page. (For an hour on
 * 2026-11-29 it stood near the middle of the first screen and faded out with
 * the first scroll; the author brought it back to its place.) Its band is
 * left clear (the page's own ground here is the render): over the wall it
 * drew a hard #202020 edge across the picture. The menu itself is untouched.
 *
 * Under the menu, one word: UNEARTHED (2026-11-30, the author's choice, with
 * no subtitle: the pendants coming up out of the ground say the rest). Julius,
 * uppercase, at the site's one tracking, in the light grey the pendants'
 * names wear over the ground, larger than the menu; it stands in the menu's
 * band and scrolls away with it, and lets every pointer through to the ground.
 * Moved 300px further down on a computer the same day (the author's asking),
 * onto the far wall, still clear above the ground's lip on a 1920 screen. On
 * a phone it moves by the same share of the picture instead (300px at 1920 is
 * 550 of the render's 3522 units; the phone sees 1126 of them across, so
 * 48.8vw, about 183px on an iPhone 8): 300px there would set it on the
 * ground's lip, among the far pendants coming up. Brought back up to 140px
 * later that morning (the author's asking; 22.8vw on a phone, the same
 * share), and made to fade out with the first scroll (`TitleFade`, gone by
 * 18% of a screen), so the pendants have the screen to themselves sooner.
 *
 * For Mind's section is `standalone`: with the doors it was pulled up a
 * screen, over the hero's pin, and faded in by the hero's own measure; under
 * the ground it simply follows and fades in as it comes up the screen.
 */
const NAV_CSS = `
.tr-nav{position:absolute;left:0;right:0;top:0;z-index:30}
.tr-nav > header{background:transparent !important}
.tr-title{margin:calc(clamp(6px,1.6vh,20px) + 140px) 0 0;text-align:center;pointer-events:none;
  font-family:${JULIUS};font-weight:400;font-size:clamp(18px,1.5vw,24px);line-height:1;
  letter-spacing:${TRACK};padding-left:${TRACK};text-transform:uppercase;color:#dcdcdc}
@media (max-width:767px){.tr-title{margin-top:calc(clamp(6px,1.6vh,20px) + 22.8vw)}}
`

export default function Home() {
  return (
    <>
      {/* The page's title for Google and screen readers, not drawn: the
          homepage's composition carries no heading element (2026-11-20, the
          audit). */}
      <h1 className="sr-only">Pandov — sculptural objects, jewellery and lighting</h1>
      <style>{NAV_CSS}</style>
      <div className="tr-nav">
        <Navigation bgColor="#202020" />
        <TitleFade className="tr-title">Unearthed</TitleFade>
      </div>
      <TerraHero />
      <CategoriesSection standalone />
      {/* Making, then Selected (2026-11-05, the author's asking): Making's
          dark wood at its foot runs straight on into Selected's #202020.
          Since 2026-11-30 only that dark wood is left of Making's scene here
          (the author's asking): its words come with the lamp at the foot of
          the categories (`components/space-lamp.tsx`). */}
      <MakingSection woodOnly />
      <SelectedSection />
      <Footer />
    </>
  )
}

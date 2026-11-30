/**
 * MOVED (2026-11-29): the top menu that came down on a scroll up over the
 * doors (`RevealOnScrollUp`) belongs to the homepage with the doors, which
 * left the homepage that day for "the ground" (`components/terra-hero.tsx`).
 * That homepage is kept whole, as it was, at /homepage-vechi (`app/homepage-
 * vechi/page.tsx`), and this part with it, in `components/homepage-
 * vechi/reveal-on-scroll-up.tsx`. Nothing imports this file any more; it only
 * points there, so no second version of the code can drift or break the build.
 * To use it again on a live page, copy the frozen file back here rather than
 * editing it in place. This file can be deleted.
 */
export { RevealOnScrollUp } from "@/components/homepage-vechi/reveal-on-scroll-up"

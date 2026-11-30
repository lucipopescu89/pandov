/**
 * Where text set on the side stands (the author's rule).
 *
 * Since 2026-11-30, later that morning, to see how it looks: a third of the
 * page's width in from either side. Text set on the left begins at a third of
 * the width (`TEXT_LEFT`); text set on the right ends a third of the width in
 * from the right edge (`TEXT_RIGHT`, for `right:`, with the text aligned to
 * its right). 100vw is the page's width: the site has no scrollbar.
 *
 * Until then (that morning, the rule's first form): as far in as the
 * homepage's Making words, the Making frame's margin plus 582.6 / 1893 of the
 * frame, about 591px on a 1920 × 1080 screen:
 *   calc((100vw - min(100vw, 177.778vh)) / 2 + min(100vw, 177.778vh) * 0.307765)
 *
 * On a phone a side text stands 8vw in, as on the Making page's phone.
 */
export const TEXT_LEFT = "33.333vw"
export const TEXT_RIGHT = "33.333vw"
export const TEXT_LEFT_PHONE = "8vw"
export const TEXT_RIGHT_PHONE = "8vw"

/**
 * The homepage's one distance between sections (2026-11-30, the author's
 * asking), between what is seen rather than between the pictures' boxes (see
 * `components/categories-section.tsx`): the ground to For Mind, For Mind to
 * For Body, For Body to For Space, the lamp to Making's dark wood, the wood
 * to Selected.
 */
export const SECTION_GAP = "20vh"
export const SECTION_GAP_PHONE = "14vh"

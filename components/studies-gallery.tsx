import { BodyWipGallery } from "@/components/body-wip-gallery"
import { CollectionName, LIST_SPACE, NOTE_TO_NAME, WorkInProgress, type Theme } from "@/components/collection-page"
import type { Study } from "@/lib/studies"

/**
 * The studies on `/mind` and `/space` (2026-12-01, the author's asking): the
 * note and the gold rule, then the gallery that goes round, as under Body's
 * rule (`body-collections.tsx`), with the same gaps: the rule to the name
 * `STUDY_NAME_TOP`, the side pictures at `STUDY_SIDE_OPACITY`.
 *
 * Body's pieces are sized by their metal; a study is a whole picture, so
 * every one is drawn `STUDY_H` high (before the gallery's own scale, 140% on
 * a computer, so 616px there) at its own width: a square as wide as it is high, a portrait
 * narrower.
 */
export const STUDY_H = 440
/**
 * Larger than Body's pieces (2026-12-01, the author's asking: the real
 * objects are larger than jewellery; 320 earlier that day), so the gallery
 * spreads further for them: these override `body-wip-gallery.tsx`'s slot
 * (and, on a phone, its scale, so a square study keeps clear of the
 * screen's edges, as `PHONE_PIECE_W` asks of Body's pieces).
 */
const STUDIES_CSS = [
  `.studies .bg-stage{--slot:min(760px,48vw)}`,
  // A laptop under 1280px: a little smaller, so a square study clears its neighbours.
  `@media (max-width:1279px){.studies .bg-stage{--slot:52vw;--gs:1.15}}`,
  `@media (max-width:1023px){.studies .bg-stage{--slot:56vw;--gs:1.1}}`,
  `@media (max-width:767px){.studies .bg-stage{--slot:66vw;--gs:0.68}}`,
].join("\n")
/**
 * A study's drawn size: `STUDY_H` high at its own width, but never wider than
 * a square one (2026-12-01, She Brings Light, the first landscape study): a
 * wider picture is drawn at a square's width and shorter, centred on the
 * stage, so it keeps clear of its neighbours and, on a phone, of the screen's
 * edges.
 */
function studyBox(s: Study) {
  const w = (s.w / s.h) * STUDY_H
  if (w <= STUDY_H) return { w, h: STUDY_H }
  return { w: STUDY_H, h: (s.h / s.w) * STUDY_H }
}
/** The note to the first name: the note's own, since the rule went above it (2026-12-01). */
export const STUDY_NAME_TOP = NOTE_TO_NAME
export const STUDY_SIDE_OPACITY = 0.1
/** The last study to the bottom menu, px, as Body's (the menu keeps its own 80 above it). */
export const STUDIES_END = 200

export function StudiesGallery({
  theme,
  page,
  studies,
  noun,
}: {
  theme: Theme
  page: "mind" | "space"
  studies: Study[]
  /** Said after a study's name to a screen reader: "a study". */
  noun: string
}) {
  return (
    <>
      <WorkInProgress theme={theme} style={{ marginTop: LIST_SPACE.note }} />
      <style>{STUDIES_CSS}</style>
      <div className="studies" style={{ display: "contents" }}>
      <BodyWipGallery
        items={studies.map((s) => ({
          src: `/images/studies/${page}/${s.file}`,
          alt: `${s.name}, ${noun}`,
          ...studyBox(s),
        }))}
        names={studies.map((s) => (
          <CollectionName key={s.file} theme={theme} as="h2">
            {s.name}
          </CollectionName>
        ))}
        stageH={STUDY_H}
        sideOpacity={STUDY_SIDE_OPACITY}
        nameTop={STUDY_NAME_TOP}
        stageTop={LIST_SPACE.piece}
      />
      </div>
    </>
  )
}

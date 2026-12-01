import type { CSSProperties } from "react"
import { TEXT_FONT, TEXT_SIZE, TEXT_TRACK } from "@/lib/type"

/**
 * The line of intent at the head of Mind, Body and Space (2026-10-28, the
 * author's asking): centred, in Manrope (Assistant Light until 2026-11-16),
 * the face the pendant pages give a piece's own line (`.pp-line` in
 * `pendant-page.tsx`), not Julius.
 *
 * Each paragraph is a list of lines, broken where the author's text breaks.
 * The first is the statement, standing a short pause above the rest.
 */
/** The same size on all three pages: the floor for read text, 14px, up to 15 on a wide screen. */
export const INTRO_FONT_SIZE = `${TEXT_SIZE}px`
export const INTRO_LINE_HEIGHT = 1.5
/** The pause between paragraphs, in lines. */
export const INTRO_PAUSE = 0.75

export function CollectionIntro({
  paragraphs,
  color,
  fontSize = INTRO_FONT_SIZE,
  className,
  style,
}: {
  paragraphs: string[][]
  color: string
  fontSize?: string
  className?: string
  style?: CSSProperties
}) {
  return (
    <div
      className={className}
      style={{
        fontFamily: TEXT_FONT,
        fontWeight: 400,
        fontSize,
        lineHeight: INTRO_LINE_HEIGHT,
        letterSpacing: TEXT_TRACK,
        textAlign: "center",
        color,
        ...style,
      }}
    >
      {paragraphs.map((lines, i) => (
        <p key={i} style={{ margin: 0, marginTop: i ? `${INTRO_PAUSE}em` : 0 }}>
          {lines.map((line, j) => (
            <span key={j} style={{ display: "block" }}>
              {line}
            </span>
          ))}
        </p>
      ))}
    </div>
  )
}

/**
 * Mind's statement. Since 2026-11-30 (the author's asking) it stands on the
 * homepage under "For Mind" (`categories-section.tsx`) and no longer heads
 * the Mind page, which opens straight on the paragraph. It is kept at the
 * head of the page's description for search and sharing (`app/mind/page.tsx`).
 */
// "Objects that invite curiosity." until 2026-12-01: "Forms", a suggestion
// the author passed on and left to Claude, who kept it for Mind (a sculptural,
// open word, and Space's line already begins with "Objects").
export const MIND_LINE = "Forms that invite curiosity."

/**
 * Body's and Space's statements, as Mind's (2026-12-01, the author's asking):
 * they stand on the homepage under "For Body" and "For Space"
 * (`categories-section.tsx`, `space-lamp.tsx`) and no longer head their
 * pages; each still leads its page's description for search and sharing.
 */
export const BODY_LINE = "Jewellery worn with intention."
export const SPACE_LINE = "Objects that shape atmosphere."

export const MIND_INTRO = [
  ["Not every object needs to solve a problem.", "Some exist to slow us down.", "To ask questions.", "To reward attention."],
]

export const BODY_INTRO = [
  ["Designed not just as accessories,", "but as companions."],
  ["They become part of the person who wears them."],
]

export const SPACE_INTRO = [
  ["Exploring the relationship between function and sculpture,", "these works become quiet presences", "within everyday spaces."],
]

/** The page's description for search and sharing, from its intro. */
export const introText = (paragraphs: string[][]) => paragraphs.flat().join(" ")

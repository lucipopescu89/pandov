/**
 * Making's words on the homepage, five lines broken as the author broke them
 * (2026-11-18). Kept here, apart from `components/making-section.tsx`, since
 * 2026-11-30: the lamp's section (`components/space-lamp.tsx`, a client
 * component) sets them now, and importing them from the Making section would
 * carry that whole server component into the browser's bundle.
 */
export const MAKING_LINES = [
  "Pandov pieces are born from",
  "reimagining reclaimed objects,",
  "treating found natural forms,",
  "and an endless sea of drawings",
  "brought to life through technology.",
]

/**
 * Making's words on the homepage since 2026-12-01 (the author's asking), in
 * two passages. The first stands with the lamp (`space-lamp.tsx`), under the
 * title "Making"; the second with the found wood that follows it
 * (`home-found.tsx`), ending on "→ Explore". `MAKING_LINES` above stays for
 * the Making section's full scene (`making-section.tsx`), no longer on the
 * homepage.
 *
 * Each passage is a list of paragraphs; a paragraph, a list of lines, broken
 * where the author broke them; a line, a list of parts: on one line on a
 * computer, each part on its own line where the screen is narrow (under
 * 1180px, where the longest line would run into the lamp, and on a phone), so
 * the breaks stay chosen there too. Each part ends in its space, so the words
 * read and copy as one sentence.
 */
export const MAKING_DRAWN: string[][][] = [
  [["Every piece begins with a search."]],
  [
    ["Some start with a drawing."],
    ["A form takes shape ", "through hand sketches,"],
    ["then develops ", "through digital modelling."],
    ["It is materialized ", "through 3D printing ", "and CNC machining."],
  ],
]

export const MAKING_FOUND: string[][][] = [
  [["Others begin with discovery."]],
  [
    ["In nature, ", "among forms shaped by time,"],
    ["or in discarded objects ", "and reclaimed materials,"],
    ["we look for shapes, ", "textures and possibilities"],
    ["waiting to be revealed."],
  ],
]

/**
 * The studies under the rule on `/mind` and `/space` (2026-12-01, the
 * author's asking: laid out as Body's work in progress, in the same gallery
 * that goes round). The author's renders, from
 * `D:\PANDOV\MARKETING\ELEMENTE WEBSITE\2 MIND\STUDII` and `4 SPACE\STUDII`,
 * whole, uncropped (they are full pictures with their walls and grounds, not
 * pieces cut out on #202020 as Body's are), each brought to 1300px high (900 until the same day, when they were drawn larger) and
 * written as AVIF into `public/images/studies/<mind|space>/<file>`.
 *
 * `w` and `h` are the file's pixels. The order is this list's: move an entry
 * to move a study. The name is the file's (Fall's two views both "Fall").
 */
export type Study = {
  name: string
  /** Under `/images/studies/<page>/`. */
  file: string
  w: number
  h: number
}

export const MIND_STUDIES: Study[] = [
  { name: "Perception", file: "perception.avif", w: 1300, h: 1300 },
  { name: "Fall", file: "fall-2.avif", w: 1300, h: 1300 },
  { name: "Fall", file: "fall.avif", w: 1200, h: 1200 },
  { name: "Eating Anima", file: "eatinganima.avif", w: 825, h: 1300 },
  { name: "Goat", file: "goat.avif", w: 825, h: 1300 },
  { name: "Moons", file: "moons.avif", w: 825, h: 1300 },
  { name: "Pen", file: "pen.avif", w: 825, h: 1300 },
  { name: "Eye in the Sky", file: "eye-in-the-sky.avif", w: 1300, h: 1300 },
]

export const SPACE_STUDIES: Study[] = [
  { name: "Ume", file: "ume.avif", w: 978, h: 1300 },
  { name: "Zsin", file: "zsin.avif", w: 977, h: 1300 },
  { name: "Orez", file: "orez.avif", w: 841, h: 1300 },
  { name: "Grounded", file: "grounded.avif", w: 841, h: 1300 },
  { name: "Icarus", file: "icarus.avif", w: 978, h: 1300 },
  { name: "Fade", file: "fade.avif", w: 825, h: 1300 },
  { name: "Flame", file: "flame.avif", w: 825, h: 1300 },
  { name: "Nerv", file: "nerv.avif", w: 825, h: 1300 },
  { name: "Soma", file: "soma.avif", w: 922, h: 1300 },
  { name: "Lil", file: "lil.avif", w: 1300, h: 1300 },
  { name: "Noiz", file: "noiz.avif", w: 1300, h: 1300 },
  // Added 2026-12-01 (the author's asking: new renders in 4 SPACE\STUDII).
  { name: "Arguing", file: "arguing.avif", w: 825, h: 1300 },
  { name: "Meditations", file: "meditations.avif", w: 825, h: 1300 },
  { name: "Same", file: "same.avif", w: 825, h: 1300 },
  // Landscape, the first: drawn no wider than a square study (`studyBox`).
  { name: "She Brings Light", file: "she-brings-light.avif", w: 1765, h: 1300 },
  { name: "Tandem", file: "tandem.avif", w: 982, h: 1300 },
]

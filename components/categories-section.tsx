"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ease, heroUp } from "@/lib/played-beat"
import { JULIUS, JULIUS_MIN, LABEL_SIZE, TEXT_FONT, TEXT_SIZE, TEXT_TRACK, TITLE_SIZE, TRACK } from "@/lib/type"
import { SECTION_GAP, SECTION_GAP_PHONE, TEXT_LEFT, TEXT_LEFT_PHONE } from "@/lib/layout"
import { BODY_LINE, MIND_LINE } from "@/components/collection-intro"
import { SpaceLamp } from "@/components/space-lamp"
import { HomeFound } from "@/components/home-found"

/** Chess (Mind), figure (Body) and lamp (Space) all sit slightly back. */
const CATEGORY_IMAGE_OPACITY = 0.85

/**
 * The homepage on #202020 (2026-11-21, the author's asking), each category's
 * photograph shot on white in a white band the screen's whole width, the
 * photograph centred in it and its words above it on the dark.
 *
 * The bands stand at about the same height, but not the same: the chess set
 * and the Space sculpture are larger objects than a pendant, so their bands
 * are a little taller (`*_BAND_VH`, `*_PHONE_BAND_VH`). The objects keep about
 * the size they had before.
 *
 * Until that day the three rows stood on white, For Body and For Space crossed
 * on two columns either side of the centre line (`COLUMN_*`, `onColumn`, kept
 * below for the record), and For Space washed into Making's white
 * (`useWhiteOut`). The file before that day is in git history and in
 * `D:\PANDOV\Claude outputs\backup homepage negru`.
 */
const DARK = "#202020"
/** The words on the dark: the hero's grey, as "We give form to presence". */
const WORDS_GREY = "#888"
/** From the foot of "→ Explore" to the top of the white band, px. */
const LABEL_GAP = 48
/**
 * The dark between the rows, so the page breathes (the author's asking, the
 * same day), and the same everywhere (asked again the same morning): from the
 * foot of one white band to the top of the next row's words, and from the
 * doors to "For Mind", `ROW_GAP` (`ROW_GAP_PHONE` on a phone). Each row after
 * For Mind opens with it.
 */
const ROW_GAP = "28vh"
const ROW_GAP_PHONE = "18vh"
/**
 * The three rows as the author laid them out on 2026-11-30 (a mock-up of the
 * homepage, and the same morning's asking). Every row's words stand on the
 * left, as far in as Making's (`TEXT_LEFT` in `lib/layout.ts`, the site's rule
 * for left text since that day).
 *
 *  - **For Mind**: "For Mind", Mind's statement ("Objects that invite
 *    curiosity.", `MIND_LINE`, taken off the head of the Mind page) and "→
 *    Explore"; under them the Chess Set page's first photograph, the army in
 *    the dark with the one gold piece, the page's whole width as on the Chess
 *    Set page, the same file (`chess-set/headline-2400.avif`, "Imagine
 *    headline", since 2026-11-30 with the gold piece's reflection whole). Its ground is #202020 to its edges, so it lies on
 *    the dark with no band or frame. For an hour that morning it was fitted
 *    whole into the screen, centred; the author asked for it the page's width.
 *  - **For Body**: "For Body" and "→ Explore", and right of them, from the
 *    page's middle, the Seed earrings on #202020 (`cat-body-seeds.avif`, cut
 *    from "Seed Earrings 202020.png" round the pair), as large as the right
 *    half allows since 2026-11-30, afternoon (`BODY_PIC_H`). Until then the Mother Nature pendant on white in a white
 *    band, its words centred over it.
 *  - **For Space**: the lamp that goes out and lights (`SpaceLamp`,
 *    `components/space-lamp.tsx`), and Making's words with it.
 *
 * The rows stand closer than `ROW_GAP` now (`SECTION_GAP`, one distance
 * between all the homepage's sections): the chess photograph's foot is its reflections dying into the dark,
 * so the dark under it is already a pause.
 */
const MIND_PHOTO_ASPECT = 2400 / 1653
/** From the title to the statement, and from the statement to "→ Explore", px. */
const MIND_LINE_GAP = 24
const EXPLORE_GAP = 18
const BODY_PIC_ASPECT = 2150 / 2560
/**
 * The earrings' height (2026-11-30, afternoon, the author's asking: larger).
 * As large as the page's right half allows, as For Mind's and For Space's
 * pictures are: the picture as wide as that half (`--mind-w`), and never so
 * tall that the earrings themselves (the picture less its dark top and foot,
 * 142 and 149 of 2560) are taller than the lamp's frame (45.833 units, the
 * screen's height at most). On a laptop it fills the right half, 720 × 857.
 * Until then `min(34vw, 58vh)`, about a third of the width ("not too large",
 * the author's wish that morning).
 */
const BODY_SEEN = (2560 - 142 - 149) / 2560
/** Then, minutes later (the author's asking): 85% of that, centred in the right half as before. */
const BODY_SCALE = 0.85
const BODY_PIC_H = `calc(${BODY_SCALE} * min(var(--mind-w) / ${BODY_PIC_ASPECT.toFixed(4)}, ${(45.833 / BODY_SEEN).toFixed(3)} * var(--u)))`
/**
 * One distance between the homepage's sections (2026-11-30, the author's
 * asking), measured between what is seen, not between the pictures' boxes:
 * the photographs stand on #202020 with margins of their own, not all cut
 * alike (the author's warning), so each row's distance takes off the dark its
 * pictures bring. The chess photograph's foot is 14.26% dark (its reflections
 * end at 1575 of 1837), its top 17.58% (the army begins at 323); the
 * earrings' cut has 5.55% dark over the pair and 5.82% under it; the lamp's
 * daylight cut has none. `--sec-gap` is also the distance from the ground to
 * For Mind's words, and from the lamp to Selected (space-lamp.tsx,
 * making-section.tsx). From words to their picture under them: `WORDS_UNDER`.
 */
const WORDS_UNDER = "6vh"
const MIND_PHOTO_H = `${+((100 * 1653) / 2400).toFixed(3)}vw`
/**
 * For Mind framed as For Space's lamp is (2026-11-30, the author's asking, to
 * see how it looks): its words on the left, and right of them, from the
 * page's middle, "1_CHESS SET" (the set on its board, cut to the lamp's
 * daylight frame, 1171 × 1431 of the square's 1431, x 180 on,
 * `cat-mind-set.avif`), exactly the lamp's size (`--u` as in space-lamp.tsx:
 * 37.5 units wide, 45.833 tall). On a phone, as the lamp: the words over it,
 * the picture 64% of the width from 18vw. `false` brings back the headline
 * photograph across the page's width. The set's own dark: 35.92% over the
 * pieces (they begin at 514 of 1431), 13.35% under the reflections (1240).
 */
const MIND_FRAMED = true
const SET_DARK_TOP = 514 / 1431
const SET_DARK_FOOT = (1431 - 1240) / 1431
/**
 * Later that morning (the author's asking): scaled to take the whole of the
 * page's right half, as the lamp now does: the window from the page's middle
 * to its right edge (`--mind-w`), the lamp's height (`--mind-h`), and the
 * whole square (`cat-mind-set-sq.avif`) laid over it, cut to cover it: on a
 * tall window a little of its sides (from 40% across), on a wide one a little
 * of its top's dark (from 75% down). Where the set's pieces and its
 * reflections' foot fall depends on that cut: `--mind-top`, `--mind-foot`.
 * The For Body earrings stand under the lamp's middle (18.75 units right of
 * the page's middle), aligned with it. Its window is the lamp's daylight
 * window exactly (the author's asking, that afternoon: the two equal, as tall
 * as the screen): the screen's height, from the page's middle to its right
 * edge, or as near it as the lamp's picture reaches on a very wide screen.
 */
const SET_POS_X = 0.4
const SET_POS_Y = 0.75
const MIND_DARK_TOP = 323 / 1837
const MIND_DARK_FOOT = (1837 - 1575) / 1837
const BODY_DARK_TOP = 142 / 2560

const BODY_BAND_VH = 56
/** The pendant inside its band (60 before, without a band). */
const BODY_IN_BAND_VH = 52
/**
 * Space larger than Mind's chess set, which read the largest (the author's
 * asking, the same day), and white above the sculpture's head, which stood
 * close to the top of the photograph: the room is `SPACE_ROOM_VH` high, at the
 * foot of a band `SPACE_BAND_VH` high, the white of its top running on into
 * the band's.
 */
const SPACE_BAND_VH = 86
const SPACE_ROOM_VH = 76
const BODY_PHONE_BAND_VH = 56
const BODY_PHONE_IN_BAND_VH = 52
const SPACE_PHONE_BAND_VH = 78
const SPACE_PHONE_ROOM_VH = 70
/** A band is a link to its category's page too (the author's asking, the same day). */
const BAND_LINK: React.CSSProperties = { textDecoration: "none", cursor: "pointer" }
const BAND: React.CSSProperties = {
  width: "100%",
  background: "#fff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  position: "relative",
  overflow: "hidden",
}

/**
 * Where each object's own axis falls across its photograph, read off the
 * pixels: the midpoint of the dark shape, row by row, through the figure. The
 * pendant's is a hair left of the frame's centre and steady from the ring to
 * the tip. The sculpture's is 0.448. It runs from 0.446 through the body to
 * 0.454 at the head, in the author's photograph of 2026-09-26, which replaced
 * one where it stood at 0.456. It is these lines, not the middle of each image,
 * that stand on the columns. BODY_RING is the left edge of the pendant's ring,
 * the part of it that reaches furthest towards the words. Re-measure if either
 * photograph is replaced.
 */
const BODY_ASPECT = 1026 / 1868
const BODY_AXIS = 0.495
const BODY_RING = 0.203
const SPACE_W = 2294
const SPACE_H = 1600
const SPACE_ASPECT = SPACE_W / SPACE_H
const SPACE_AXIS = 0.448

/** The pendant is drawn 60vh high; this is its width at that height. */
const BODY_H_VH = 60
const BODY_W_VH = +(BODY_H_VH * BODY_ASPECT).toFixed(3)

/**
 * On a wide screen For Body and For Space share two verticals, a twelfth of
 * the page either side of the centre line the menus sit on. "For Body" stands
 * on the left one with the Space sculpture under it; the pendant hangs on the
 * right one with "For Space" under it. The two rows read as one composition,
 * crossed. They stood a sixth out at first, on the thirds; that left the words
 * and the pendant too far apart to read as a pair, and the distance was
 * halved.
 *
 * A fraction of the page rather than pixels, so it holds at any width. Before
 * this the four were placed independently — the words by fixed offsets from
 * the centre, the sculpture by a cover crop that shifts with the shape of the
 * screen — and they drifted apart differently on every monitor: at 1440px the
 * sculpture stood 169px off the line of the words above it, at 1920px 106px.
 * Percentages of the row, not vw, because vw counts the scrollbar gutter and
 * the centre line does not.
 *
 * The twelfth has a floor. The pendant is sized by the height of the screen
 * and the columns by its width, so on a squarer or smaller screen the ring
 * closes on the words, and on an upright tablet it would run over them. The
 * floor keeps COLUMN_GAP_PX between the ring and the end of "For Body" at its
 * largest, LABEL_HALF_PX either side of its line. Both columns move out
 * together, so the words stay on their objects and the pair stays centred; only
 * the fraction gives. On the common desktop sizes, 1280×720 to 2560×1440, the
 * twelfth is the larger and the floor never applies.
 */
const LABEL_HALF_PX = 68
const COLUMN_GAP_PX = 60
const COLUMN_FLOOR = `${(LABEL_HALF_PX + COLUMN_GAP_PX) / 2}px + ${+(((BODY_AXIS - BODY_RING) * BODY_W_VH) / 2).toFixed(3)}vh`
const COLUMN_OFFSET = `max(${+(100 / 12).toFixed(4)}%, ${COLUMN_FLOOR})`
const COLUMN_LEFT = `calc(50% - ${COLUMN_OFFSET})`
const COLUMN_RIGHT = `calc(50% + ${COLUMN_OFFSET})`

/**
 * The room is drawn the full height of its row, at its own proportions and
 * whole, placed so the sculpture's axis stands on the left column. Placing it
 * by that axis replaced a box cropped with object-fit: cover, which is what
 * let the sculpture wander — a cover crop recentres on the box, and the box
 * was the shape of the screen.
 *
 * Until 2026-09-28 it was shown through a window that opened an eighth of the
 * way into the photograph, under a white fade a fifth of that window wide.
 * Between them they took away the curtain at the left of the room, and the
 * author asked for the photograph whole. Its left edge is already faded
 * nearly to white in the file (240–255, against the page's 255), so
 * SPACE_EDGE_FADE only takes the last of that grey off the edge and leaves
 * the curtain alone. The fade on the right covers the same part of the room
 * it always did, SPACE_RIGHT_FADE of it.
 *
 * Inside a browser window squarer than about 3:2, the left edge runs past the
 * page's own and the page crops it there. The axis on the column is the rule
 * that holds.
 */
const SPACE_W_VH = 100 * SPACE_ASPECT
const SPACE_EDGE_FADE = 0.06
const SPACE_RIGHT_FADE = 0.394

/**
 * On a phone, For Body and For Space stand over their objects, as For Mind
 * always has. The author asked for it on 2026-09-26, after For Body had sat
 * beside its pendant and For Space over the right of its room. The words are
 * centred, and the object is centred under them.
 *
 * `PHONE_GAP` runs from the foot of "→ Explore" to the top of the object
 * itself, not of its photograph. The photographs leave different white above
 * their objects, so each margin takes off its own: the pendant starts
 * `BODY_TOP` down its photograph, the sculpture `SPACE_TOP`.
 *
 * The pendant keeps the 55vh it had beside its words. The room is shown
 * `SPACE_PHONE_H_VH` high, through a window as wide as the phone, with the
 * sculpture's axis on the centre line. There it stands about 69vh tall, near
 * the 86vh it had when the room filled the screen and the words sat on it.
 */
const PHONE_GAP = 60
const BODY_TOP = 0.048
const BODY_PHONE_H_VH = 55
const SPACE_TOP = 0.024
const SPACE_PHONE_H_VH = 80
const SPACE_PHONE_W_VH = SPACE_PHONE_H_VH * SPACE_ASPECT

/**
 * On a phone the three rows stand the same distance apart, the author's asking
 * on 2026-09-26. The distance is measured from the foot of one row's object to
 * the top of the next row's words, once each row has finished rising into place.
 *
 * The distance is the one from the pendant to "For Space": the white under the
 * pendant (`BODY_FOOT` down its photograph) and the 100px Space's row opens
 * with. That came to 131–144px on phones.
 *
 * From For Mind to "For Body" it was 195–297px, and not one number. For Mind
 * is held on screen while it arrives, centred in a frame the height of the
 * screen, so the white under it grows with the phone's height. Its photograph
 * is `MIND_PHONE_ASPECT` as tall as the page is wide, its chess set ends
 * `MIND_FOOT` down it, and its words take `MIND_LABEL_H` above it.
 *
 * `BODY_PHONE_PULL` draws For Body's row up by the difference, worked out for
 * whatever the screen is. On a tall phone it is pulled up into the bottom of
 * For Mind's frame while For Mind is still held, into white: 35px of it on a
 * 390 × 844 screen, where the chess set ends 150px above.
 */
const MIND_PHONE_ASPECT = 1195 / 1000
const MIND_FOOT = 0.953
const MIND_LABEL_H = 72
const BODY_FOOT = 0.915

/**
 * On a wide screen For Body stands halfway between For Mind and For Space
 * (2026-11-03, the author's asking: it sat much nearer For Space). Measured
 * from the foot of the chess set to the top of the pendant, and from the foot
 * of the pendant to the top of the room: 335px and 59px at 1440 × 900, 262 and
 * 47 at 1280 × 720, 364 and 70 at 1920 × 1080. Half the difference is how far
 * the row is drawn up, and it is given back underneath, so For Space and
 * everything after it stay exactly where they were.
 *
 * The difference has three parts: For Mind's frame is a screen tall with its
 * photograph (30% of the width tall, the board ending 95% down it) centred in
 * it, the pendant's photograph is 60vh with white above and below it, and the
 * room starts at the top of its screen. Worked out, half of it is
 * 23.12vh − 6.765vw + 27px; measured, within 2px of that at every size above
 * and at 1536 × 864, 2560 × 1440 and 1280 × 1000. The phone has its own even
 * spacing (`BODY_PHONE_PULL`) and is left alone.
 */
const BODY_LIFT = "calc(23.12vh - 6.765vw + 27px - 40px)"
// The same day, seen on the page, the author asked for it 80px lower than
// halfway, then 40px back up: 40px below halfway, hence the − 40px above.
// For Space still stays where it was.
const BODY_PHONE_PULL = `calc(${+((1 - BODY_FOOT) * BODY_PHONE_H_VH - 50).toFixed(4)}vh + ${MIND_LABEL_H / 2}px + ${+((0.5 - (1 - MIND_FOOT)) * MIND_PHONE_ASPECT * 100).toFixed(4)}vw)`

/**
 * Puts a CategoryLabel on a column by its letters rather than by its box. The
 * title carries 0.2em of letter-spacing after its last letter as well as
 * between them, so the letters stand 0.1em left of the centre of their own
 * box. The wrapper takes the title's size so that 0.1em can be handed back
 * here. `lift` moves it up from the middle of the row.
 */
function onColumn(left: string, lift = 0): React.CSSProperties {
  return {
    position: "absolute",
    top: "50%",
    left,
    fontSize: TITLE_SIZE,
    transform: `translate(calc(-50% + 0.1em), calc(-50% - ${lift}px))`,
  }
}

/**
 * For Mind comes up out of the hero's white, played, not scrolled (2026-10-02,
 * the author's asking, after the hero's doors and Presence were played the
 * same day; see `lib/played-beat.ts`).
 *
 * The scroll after the Presence composition starts it, and the page is held
 * while it plays: the hero washes the screen to white (MIND_WASH_S, played by
 * `components/hero-animation.tsx`), a breath of empty white, then For Mind
 * fades in and rises from below into its place, where it comes to rest. The
 * scroll after that carries it on up the page with For Body and For Space
 * behind it. Scrolled back up, it sinks and fades and the white washes off
 * Presence again.
 *
 * It does not grow as it comes. Until 2026-09-21 it also eased forward from
 * 94% of its size over the fade; the author asked for that to go, and the
 * entrance is the fade and the rise alone.
 *
 * The proportions are those of the scrolled beat the author approved, a vh of
 * which a steady hand covered in about a thirtieth of a second: a wash of 24
 * vh, a breath of 12, a fade of 34 and a rise of 46. The breath is shorter
 * here, because still white held for a whole turn of the wheel read as a gap,
 * not a breath. 2.6s in all, as long as Presence's.
 *
 * Until then the row was pinned for 58 vh of scrolling and rose at the page's
 * own speed, so that it could hand over to the page without a seam at the
 * unpin. Played, it comes to rest before the page moves it on, so it eases in
 * and out instead. The fade leads the rise, so the picture is seen while it is
 * still low: at half strength it is still some 37 vh under its place, about
 * where the author asked for it to show on 2026-09-28.
 */
/*
 * Quicker and more direct (2026-10-27, the author's asking): 1.55s in all,
 * from 2.6, the rise a third of the way it was.
 *
 * Scrolled, no longer played (2026-11-22, the author's asking: after
 * Presence, For Mind "stayed a little stuck", the page held while its beat
 * played and the rest of the same scroll held after it). The page scrolls as
 * any page does from Presence on, and For Mind's row simply comes up with it
 * into its place, as the hero lets go: the page's own movement is its rise.
 * It comes out of the dark over the last `MIND_IN_VH` of that way, its
 * strength read off how far its top still is from its place. The hero's
 * darkening comes before it, over the same scroll (`components/hero-animation.tsx`).
 */
/** The way, vh of scrolling, over which For Mind comes up into its place out of the dark. */
export const MIND_IN_VH = 26

const textStyle = {
  fontFamily: "'Julius Sans One', sans-serif",
  letterSpacing: TRACK,
  textTransform: "uppercase" as const,
}

function CategoryLabel({
  title,
  align = "center",
  dark = false,
  href,
}: {
  title: string
  align?: "center" | "right"
  dark?: boolean
  href?: string
}) {
  // On the homepage's dark since 2026-11-21: both lines in the hero's grey.
  // (`dark` was for words set on a photograph; none are now.)
  void dark
  const color = WORDS_GREY
  const exploreColor = WORDS_GREY

  const content = (
    <div
      style={{
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        gap: "18px",
        cursor: href ? "pointer" : "default",
      }}
    >
      <p style={{ ...textStyle, fontSize: TITLE_SIZE, color, fontWeight: 400, margin: 0 }}>
        {title}
      </p>
      <p style={{ ...textStyle, fontSize: LABEL_SIZE, color: exploreColor, fontWeight: 400, margin: 0 }}>
        &rarr; Explore
      </p>
    </div>
  )

  if (href) {
    return <a href={href} style={{ textDecoration: "none" }}>{content}</a>
  }

  return content
}

// Reusable hook: returns a value 0→1 as the element scrolls into the viewport center
/**
 * The rows' one way in (2026-11-30, the author's asking: For Body's earrings
 * came in differently from the others). For Body faded and rose 30px, fully
 * there only when its top was 30% down the screen, behind a 0.1s
 * transition; For Mind fades only, as its top comes from `STANDALONE_FROM` to
 * `STANDALONE_TO` of the screen, eased; For Space did not fade at all. Now all
 * three come in as For Mind does: its strength alone, no movement, written
 * from the scroll. (For Space's is in space-lamp.tsx, the same figures.)
 */
function useEntryFade(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const paint = () => {
      raf = 0
      const vh = window.innerHeight
      const top = el.getBoundingClientRect().top
      const f = ease(Math.max(0, Math.min(1, (STANDALONE_FROM * vh - top) / ((STANDALONE_FROM - STANDALONE_TO) * vh))))
      el.style.opacity = f.toFixed(3)
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    paint()
    window.addEventListener("scroll", kick, { passive: true })
    window.addEventListener("resize", kick)
    window.addEventListener("pageshow", kick)
    return () => {
      window.removeEventListener("scroll", kick)
      window.removeEventListener("resize", kick)
      window.removeEventListener("pageshow", kick)
      cancelAnimationFrame(raf)
    }
  }, [ref])
}

function useScrollFadeIn(ref: React.RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      // Start fading in when top of element is 80% down the screen, fully in at 30%
      const start = vh * 0.85
      const end = vh * 0.3
      const top = rect.top
      const raw = (start - top) / (start - end)
      setProgress(Math.min(1, Math.max(0, raw)))
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener("scroll", onScroll)
  }, [ref])

  return progress
}

/**
 * For Space washes to white as Making comes up under it (2026-11-05, the
 * author's asking: "lin și elegant"). A white veil over the whole row, the
 * room and the words alike, rises from nothing as Making's top enters the
 * bottom of the screen (the row's foot at 100% of the screen) to full as the
 * row's foot reaches `SPACE_OUT_END` of the screen, on a smootherstep, so it
 * starts and settles without a jolt. Making's own ground is white, so by then
 * the page reads as one white from Space's place down to Making's words. It
 * is written straight to the veil's style on each frame of scroll, not through
 * React state, so it follows the page without a render in between. Going back
 * up it lifts the same way.
 */
const SPACE_OUT_END = 0.35

function useWhiteOut(row: React.RefObject<HTMLElement | null>, veil: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = row.current
      const v = veil.current
      if (!el || !v) return
      const vh = window.innerHeight
      const foot = el.getBoundingClientRect().bottom
      const t = (vh - foot) / (vh * (1 - SPACE_OUT_END))
      const u = Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0
      v.style.opacity = String(u * u * u * (u * (u * 6 - 15) + 10))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    update()
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [row, veil])
}

/** The veil itself: white over the whole row, above the room and the words. */
const WHITE_VEIL: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  background: "#fff",
  opacity: 0,
  pointerEvents: "none",
  zIndex: 5,
  willChange: "opacity",
}

// FOR MIND — comes up out of the hero's dark with the scroll
//
// `standalone` (2026-11-29): under the trial opening at /terra ("the ground",
// `components/terra-hero.tsx`), which is one plain screen with no pin, so the
// row is not pulled up over it and fades in as it comes up the screen on its
// own: from its top at `STANDALONE_FROM` of the screen to `STANDALONE_TO`.
// The homepage passes nothing and is exactly as before.
const STANDALONE_FROM = 0.92
const STANDALONE_TO = 0.5
/**
 * The pictures that stand on the page's own dark (2026-11-30, the author's
 * asking: as they came in, a rectangle a shade darker than #202020 showed
 * behind them). Their grounds are #202020 in the files, but the browser may
 * draw a picture's dark a step off the page's. So each is laid over the
 * page's colour with `lighten`: wherever the picture is darker than #202020,
 * the page's own colour is shown, exactly; everything lighter (the pieces,
 * the board, the earrings) is the picture's. The row carries the page's
 * colour itself, since a fading row is drawn apart from the page and would
 * otherwise have nothing under its picture to lighten against. (Softened
 * edges were tried first, for a few minutes: they only blurred the rectangle.)
 */
const ON_DARK = `background:${DARK}`
const LIGHTEN = "mix-blend-mode:lighten"

const ROWS_CSS = `
.row-words{padding:0 24px 0 ${TEXT_LEFT};position:relative;z-index:1}
.row-head{display:inline-flex;flex-direction:column;text-decoration:none;cursor:pointer}
.row-title{font-family:${JULIUS};letter-spacing:${TRACK};text-transform:uppercase;font-size:${TITLE_SIZE};line-height:1;color:${WORDS_GREY}}
.row-explore{font-family:${JULIUS};letter-spacing:${TRACK};text-transform:uppercase;font-size:${LABEL_SIZE};line-height:1;color:${WORDS_GREY};margin-top:${EXPLORE_GAP}px}
.row-line{margin:${MIND_LINE_GAP}px 0 0;font-family:${TEXT_FONT};font-weight:400;font-size:${TEXT_SIZE}px;line-height:1.5;letter-spacing:${TEXT_TRACK};color:${WORDS_GREY}}
.row-line + .row-explore{margin-top:${EXPLORE_GAP}px}
.mind-photo-link{display:block;text-decoration:none;cursor:pointer}
.cat-sec{--sec-gap:${SECTION_GAP};--body-h:${BODY_PIC_H};--u:min(1.3333vw,2.1818vh);
  --mind-w:min(50vw, calc(50 * var(--u)));--mind-h:calc(45.833 * var(--u));--mind-s:max(var(--mind-w), var(--mind-h));
  --mind-top:calc((var(--mind-h) - var(--mind-s)) * ${SET_POS_Y} + var(--mind-s) * ${SET_DARK_TOP.toFixed(4)});
  --mind-foot:${MIND_FRAMED ? `calc(var(--mind-h) - (var(--mind-h) - var(--mind-s)) * ${SET_POS_Y} - var(--mind-s) * ${(1 - SET_DARK_FOOT).toFixed(4)})` : `calc(${MIND_PHOTO_H} * ${MIND_DARK_FOOT.toFixed(4)})`}}
.mind-row-f{${ON_DARK};display:flex;align-items:center;margin-top:calc(var(--sec-gap) - var(--mind-top))}
.mind-row-f .row-words{flex:0 0 50%;box-sizing:border-box}
.mind-pic{display:block;width:var(--mind-w);height:var(--mind-h);object-fit:cover;object-position:${SET_POS_X * 100}% ${SET_POS_Y * 100}%;opacity:${CATEGORY_IMAGE_OPACITY};${LIGHTEN}}
.mind-photo{display:block;width:100%;height:auto;aspect-ratio:${MIND_PHOTO_ASPECT.toFixed(4)};opacity:${CATEGORY_IMAGE_OPACITY};
  margin-top:calc(${WORDS_UNDER} - ${MIND_PHOTO_H} * ${MIND_DARK_TOP.toFixed(4)})}
.body-row{display:flex;align-items:center;
  margin-top:calc(var(--sec-gap) - var(--mind-foot) - var(--body-h) * ${BODY_DARK_TOP.toFixed(4)})}
.body-row .row-words{flex:0 0 50%;box-sizing:border-box;padding-right:24px}
.body-row{will-change:opacity;${ON_DARK}}
.body-pic{display:block;height:var(--body-h);width:auto;aspect-ratio:${BODY_PIC_ASPECT.toFixed(4)};opacity:${CATEGORY_IMAGE_OPACITY};${LIGHTEN};
  margin-left:calc(18.75 * var(--u) - var(--body-h) * ${(BODY_PIC_ASPECT / 2).toFixed(4)})}
@media (max-width:767px){
  .row-words{padding-left:${TEXT_LEFT_PHONE}}
  .cat-sec{--sec-gap:${SECTION_GAP_PHONE};--body-h:${(42 / BODY_PIC_ASPECT).toFixed(3)}vw;--mind-w:64vw;--mind-h:${((64 * 1431) / 1171).toFixed(3)}vw}
  .mind-row-f{display:block;margin-top:var(--sec-gap)}
  .mind-pic{margin:calc(6vh - var(--mind-top)) 0 0 18vw}
  .body-pic{margin-left:0}
  .body-pic{height:auto;width:42vw}
}
`
function MindRow({ standalone = false }: { standalone?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener("resize", check)
    return () => window.removeEventListener("resize", check)
  }, [])

  // Its place is the hero's last: the row stands exactly on the screen when
  // the hero lets go. Until then it is the page's distance below it, coming
  // up with the scroll, and its strength is how near it is (MIND_IN_VH). On
  // the way back up, laid out under the hero as a plain screen, it stays
  // whole and scrolls away with the page (see `heroUp`).
  useEffect(() => {
    const el = ref.current
    const content = contentRef.current
    if (!el || !content) return
    let raf = 0
    let shown = -1
    const paint = () => {
      raf = 0
      const top = el.getBoundingClientRect().top
      const way = (MIND_IN_VH * window.innerHeight) / 100
      const vh = window.innerHeight
      const f = standalone
        ? ease(Math.max(0, Math.min(1, (STANDALONE_FROM * vh - top) / ((STANDALONE_FROM - STANDALONE_TO) * vh))))
        : heroUp.on
          ? 1
          : ease(Math.max(0, Math.min(1, 1 - top / way)))
      if (Math.abs(f - shown) < 0.002) return
      shown = f
      content.style.opacity = f.toFixed(3)
      content.style.pointerEvents = f > 0 ? "auto" : "none"
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    paint()
    window.addEventListener("scroll", kick, { passive: true })
    window.addEventListener("resize", kick)
    window.addEventListener("pageshow", kick)
    return () => {
      window.removeEventListener("scroll", kick)
      window.removeEventListener("resize", kick)
      window.removeEventListener("pageshow", kick)
      cancelAnimationFrame(raf)
    }
  }, [standalone])

  return (
    /* One screen, and no longer pinned: the beat is played where the row
       stands, and the scroll after it carries the row on with the page.
       Deliberately transparent, not white. This section is pulled up over the
       hero's last screen, and a white ground here would cover the hero while
       it is still washing. Left clear, the white under all of this is the
       section's own background, which paints below the hero, so the hero
       washes out over it and then slides away against it without a seam. The
       overflow keeps the rising picture inside the screen it rises on. */
    <div
      ref={ref}
      style={{
        position: "relative",
        // No height of its own since 2026-11-30: the photograph is the
        // page's width and makes the row as tall as it is.
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        // Its words ROW_GAP down the screen, as far under the doors as each
        // row stands under the one before.
        // The one distance between sections (2026-11-30, `SECTION_GAP`).
        paddingTop: standalone ? (MIND_FRAMED ? 0 : "var(--sec-gap)") : isMobile ? ROW_GAP_PHONE : ROW_GAP,
      }}
    >
      {/* Not clickable until it has begun to appear. This row is pulled up
          over the hero's last screen, so for the whole Presence beat it is
          already there at opacity 0, behind "We give form to presence", and
          an invisible link still takes the click, which sent people to /mind
          from what looked like empty ground. Its player writes the fade, the
          rise and the clicks; React sets them once, unseen, and never again. */}
      <div
        ref={contentRef}
        style={{
          width: "100%",
          opacity: 0,
          willChange: "opacity",
          pointerEvents: "none",
        }}
      >
        {/* Its words on the left (2026-11-30, the author's mock-up): "For
            Mind", the statement in Manrope, "→ Explore", one link only as
            wide as its lines; under them the photograph, the page's width, a
            link too. The rows' stylesheet (`ROWS_CSS`) is set here, once,
            for all three rows. */}
        <style>{ROWS_CSS}</style>
        {MIND_FRAMED ? (
          <div className="mind-row-f">
            <div className="row-words">
              <a href="/mind" className="row-head">
                <span className="row-title">For Mind</span>
                <span className="row-line">{MIND_LINE}</span>
                <span className="row-explore">&rarr; Explore</span>
              </a>
            </div>
            <a href="/mind" aria-label="For Mind" style={BAND_LINK}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cat-mind-set-sq.avif"
                alt="Chess Set on its board — For Mind"
                width={1400}
                height={1400}
                decoding="async"
                className="mind-pic"
              />
            </a>
          </div>
        ) : (
          <>
            <div className="row-words">
              <a href="/mind" className="row-head">
                <span className="row-title">For Mind</span>
                <span className="row-line">{MIND_LINE}</span>
                <span className="row-explore">&rarr; Explore</span>
              </a>
            </div>
            <a href="/mind" aria-label="For Mind" className="mind-photo-link">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/chess-set/headline-2400.avif"
                alt="Chess Set — For Mind"
                width={2400}
                height={1653}
                decoding="async"
                className="mind-photo"
              />
            </a>
          </>
        )}
      </div>
    </div>
  )
}

// FOR BODY — its words on the left, the earrings right of them, fading in
function BodyRow() {
  const ref = useRef<HTMLDivElement>(null)
  useEntryFade(ref)
  return (
    <div ref={ref} className="body-row" style={{ opacity: 0 }}>
      <div className="row-words">
        <a href="/body" className="row-head">
          <span className="row-title">For Body</span>
          <span className="row-line">{BODY_LINE}</span>
          <span className="row-explore">&rarr; Explore</span>
        </a>
      </div>
      <a href="/body" aria-label="For Body" style={BAND_LINK}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/cat-body-seeds.avif" alt="Seed earrings — For Body" width={1100} height={1310} decoding="async" className="body-pic" />
      </a>
    </div>
  )
}

export function CategoriesSection({ standalone = false }: { standalone?: boolean } = {}) {
  return (
    /**
     * Pulled up by one screen, deliberately.
     *
     * A sticky section stops being pinned one viewport before its container
     * ends — the last screen is the room its pinned child needs to travel up
     * through. The hero has finished washing to white by the time it gets
     * there, so that screen is a blank white scroll: some 900px of nothing
     * between the wash and For Mind arriving.
     *
     * Overlapping this section onto it by exactly that one screen puts For
     * Mind's row exactly on the screen at the moment the hero's pin releases,
     * which is where For Mind's beat is played. The hero then slides away,
     * washed white, against this section's own white, so nothing of it is ever
     * seen leaving and the two beats read as one dissolve.
     */
    <section className="cat-sec" style={{ background: DARK, width: "100%", marginTop: standalone ? 0 : "-100vh" }}>
      <MindRow standalone={standalone} />
      <BodyRow />
      <SpaceLamp />
      {/* Making's second passage, the found wood (2026-12-01, the author's asking). */}
      <HomeFound />
    </section>
  )
}

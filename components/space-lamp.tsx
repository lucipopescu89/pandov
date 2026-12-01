"use client"

import { useEffect, useRef } from "react"
import { MAKING_DRAWN, MAKING_FOUND } from "@/lib/making-words"
import { MakingPassage, MAKING_PASSAGE_CSS } from "@/components/making-passage"
import { FoundDrawing } from "@/components/home-found"
import { drawingLoop } from "@/lib/drawing-loop"
import { loopReach } from "@/lib/found-drawing"
import { TEXT_LEFT } from "@/lib/layout"
import { SPACE_LINE } from "@/components/collection-intro"

/**
 * FOR SPACE, the lamp that goes out and lights, and Making's words with it
 * (2026-11-30, the author's mock-ups and asking).
 *
 *  1. "For Space" and "→ Explore" on the left, and right of them, from the
 *     page's middle, Heavy Light in daylight on its wall (`heavy-real-*.avif`,
 *     cut from "Heavy_Light_Real.png" round the lamp, a portrait).
 *  2. Once the lamp stands in the middle of the screen it stays there
 *     (`position: sticky`, played by the browser; nothing holds the scroll)
 *     while the page goes on: the words go up and away, and the daylight goes
 *     out with the scroll, the picture fading to `REAL_LAST` (about 10%), as
 *     Making's words come up from below.
 *  3. When they reach the lamp (their middle at the middle of the screen,
 *     where For Space's stood), the bulb comes on, at once
 *     (`heavy-on-*.avif`, "Heavy_Light On.png", the whole picture: the lamp
 *     where it stood, the wall lit round it, its edges #202020; redone by the
 *     author on 2026-11-30, a faint edge showing, as `heavy-on-v2-*`; again that afternoon with its cable, `heavy-on-v3-*`). Scrolled back
 *     above that point it goes out again.
 *  4. Then, Making's words gone on up, two of the models the piece was drawn
 *     through turn beside it, on their own, now and then, at random (`TURN_*`), faint: 1_Model further
 *     left, 3_Model nearer the lamp (the Making page's frames,
 *     `public/images/making/heavy/`), standing on the lamp's base line at
 *     exactly its height, head to foot, and mirrored (2026-11-30), so that
 *     as they turn they come round to face the lamp. Then the lamp lets go and goes up with the page; the dark wood
 *     follows (`MakingSection woodOnly`).
 *
 * 2026-12-01 (the author's asking): Making's words are the first of its two
 * passages ("Every piece begins with a search. / Some start with a drawing.
 * …", `MAKING_DRAWN`), under the title alone; "→ Explore" closes the second,
 * with the found wood that comes up after the lamp (`home-found.tsx`). And
 * left of the words, the author's hand drawing ("desen de mana.png",
 * `making-hand.avif`) appears the moment the bulb lights, with the lit
 * picture, held with the lamp: drawn at exactly the models' height, its head
 * at the lamp's tip, its base line on the lamp's base line, its right edge
 * `HAND_GAP` short of the words' left edge. It goes up with the lamp when the
 * lamp lets go. Later that afternoon (the author's asking): at 50%, and not
 * with the bulb but a little after it, faded in with the scroll just before
 * the models come (`HAND_IN`). Not on a phone (the words stand under the lamp there, with no
 * room at their left).
 *
 * **Making as one scene** (2026-12-01, later that afternoon, the author's
 * asking: the page felt stuck while the models turned on their own beside a
 * held lamp, the words having gone on up; "Making" to stay on the page; the
 * first part to fade out and the second, the found wood, to fade in). On a
 * computer, in screens of scroll after the bulb (`a`):
 *  - the words ("MAKING" and the first passage) come up with the page and,
 *    when their middle reaches the screen's, are held there with the lamp
 *    (`.sl-mk-stick`, sticky, as tall as the lamp's pin and let go with it);
 *  - the hand drawing comes in (`HAND_IN`), then 3_Model and 1_Model
 *    (`M3_TURN`, `M1_TURN`), turning with the scroll, front to profile, and
 *    back with it on the way up; left alone (no scroll for `IDLE_MS`) each
 *    looks about on its own, at random (`TURN_*`), and goes back to the
 *    scroll's place when the page moves again. 1_Model stands right of the
 *    lamp now, facing it, so nothing stands behind the held words;
 *  - the first passage fades (`TEXT1_OUT`), a little before the lamp, the
 *    hand and the models (`PART1_OUT`);
 *  - the found wood fades in where the lamp's daylight picture stood
 *    (`PART2_IN`), framed as it was, from the page's middle, with the second
 *    passage and "→ Explore" in the first's place (`TEXT2_IN`), "MAKING"
 *    staying put above them throughout, so no words ever pass under it; its
 *    drawing lives on its own (`lib/drawing-loop.ts`);
 *  - then the scene lets go, all of it going up together with the page.
 * A phone keeps the flow it had: the words under the lamp, and the found wood
 * after it (`home-found.tsx`).
 *
 * Everything is placed in `--u`, a hundredth of the page's width (no more
 * than `U_VH` of the screen's height, so the lamp is never taller than the
 * screen). The lit picture is 3000 × 2200, `FRAME_W` × `FRAME_H` units, and
 * the daylight cut is its middle 1800 (x 600–2400), so the lamp stands at the
 * same place in both. On a computer the daylight cut starts at the page's
 * middle; the lamp then stands at about 69% across, as in the mock-up.
 *
 * On a phone (under 768px) the words stand over the lamp, the cut 64% of the
 * page's width a little right of its middle, pinned near the top; Making's
 * words (in the flow, after the lamp's track) come up under it, the bulb
 * lights as they arrive, and the lamp lets go there and goes up with them,
 * 3_Model turning beside it as it goes (there is not the room for the words
 * to pass the lamp, nor for two models).
 *
 * The opacities are written from the scroll (a frame late in strength does
 * not show); the place is the browser's own (sticky). The models are drawn on
 * canvases from frames fetched once the section is near (about 900KB on a
 * computer, 56 frames; 300KB on a phone, 28).
 */

/** The lit picture, in units (`--u`), and where the daylight cut and the lamp stand in it. */
const FRAME_W = 62.5
const FRAME_H = +(FRAME_W * (2200 / 3000)).toFixed(3)
const CUT_X = 12.5
const CUT_W = 37.5
/**
 * The lamp's base line, measured on the pictures: its tip at y 235 of 2200,
 * its foot where the wood meets the shelf's top at 1795 (1962, taken at
 * first, was the shelf's front edge: the models stood 10% too tall). Its
 * height, 1560 px.
 */
const LAMP_BASE = (1795 / 2200) * FRAME_H
const LAMP_H = (1560 / 3000) * FRAME_W
/**
 * A model's frame: from the top of its head (y 22) to its base (y 741) the
 * model is 719 of the frame's 800 px, scaled so that is exactly the lamp's
 * height from its tip to its foot, its base on the lamp's base line.
 */
const MODEL_H = +((LAMP_H * 800) / 719).toFixed(3)
const MODEL_W = +((MODEL_H * 275) / 800).toFixed(3)
const MODEL_TOP = +(LAMP_BASE - (MODEL_H * 741) / 800).toFixed(3)
/**
 * The models' middles, units from the lit picture's left; the lamp's is 31.25.
 * Since 2026-11-30 (the author's asking) close beside the lamp, 3_Model 12
 * units left of it and 1_Model 11 further, rather than spread across the left
 * of the page as in the first mock-up.
 */
const LAMP_X = 31.25
const M3_X = LAMP_X - 12
/**
 * 1_Model right of the lamp since 2026-12-01 (the author's asking: the words
 * held beside the lamp while the models turn; at 11 units left of 3_Model it
 * would stand behind them), as far from it as 3_Model, not mirrored, so it
 * faces the lamp too.
 */
const M1_X = LAMP_X + 12
/**
 * The unit. Until 2026-11-30, later in the morning: a hundredth of the page's
 * width, at most 1.75% of the screen's height. Then (the author's asking) the
 * pictures scaled to take the whole of the page's right half: the daylight
 * cut, from the page's middle, now reaches the right edge, so the unit is
 * `U_VW` of the width (37.5 units = 50vw), and still never so large that the
 * lamp is taller than `U_VH` of the screen allows (45.8 units, 92% of the
 * screen at most), since it is held in the middle of it. Where the height
 * limits it, the cut shows more of the wall to its right (the picture runs on
 * to x 3000, 50 units), up to the edge or as near as the picture goes.
 */
const U_VW = 4 / 3
/** The screen's whole height: 45.833 units = 100vh (2026-11-30, the author's asking: as large as the screen allows, the lamp whole). */
const U_VH = +(100 / 45.833).toFixed(4)
/**
 * Wide screens (later that day, the author's asking): the picture reaches the
 * right edge on every screen, so the unit is never less than 1vw (37.5 units
 * of cut from the page's middle, 50 of picture to the right edge). Where that
 * makes the lamp's frame taller than `SEEN_VH` of the screen, only that much
 * of it is seen (`--sl-v`), cut `CROP_TOP` from its top and the rest from its
 * foot (the wall above the lamp and the floor under it; the lamp itself, 10.7%
 * to 81.6% of the frame, stays whole down to a 21:9 screen).
 */
const SEEN_VH = 100
// (A blurred copy of the picture filled the gap at its right on very wide screens for an hour that day; the
// author did not like it and it went. There the picture stops short of the edge, as For Mind's does.)
const CROP_TOP = 0.3
// Undone the same day (the author's asking): on a very wide screen the
// lamp's base was cut off. Then: the frame as tall as the screen, the lamp
// whole and as large as the screen allows (`U_VH`), never cut; on a screen
// wider than about 2.2:1 the daylight picture stops short of the right edge,
// where it runs out (x 3000), until it is widened.
/** On a phone the daylight cut is this share of the page's width, from `PHONE_CUT_LEFT`. */
const PHONE_CUT = 64
const PHONE_CUT_LEFT = 18
const PHONE_U = +(PHONE_CUT / CUT_W).toFixed(4)
const PHONE_PIN_TOP = 64
/**
 * The hand drawing (2026-12-01): `making-hand.avif`, cut from the author's
 * 1697 × 1897 file at x 560, y 140, 615 × 1675, its ground #202020. In that
 * cut the head's top is at y 26, the base line (the stroke the figure stands
 * on) at 1647, the ink's right edge at x 582. Scaled so head to base line is
 * the lamp's height, as the models are.
 */
const HAND = { w: 615, h: 1675, head: 26, base: 1647, inkRight: 582 }
const HAND_S = LAMP_H / (HAND.base - HAND.head)
const HAND_W = +(HAND.w * HAND_S).toFixed(3)
const HAND_H = +(HAND.h * HAND_S).toFixed(3)
const HAND_TOP = +(LAMP_BASE - HAND.base * HAND_S).toFixed(3)
/** From the drawing's ink to the words' left edge, units. */
const HAND_GAP = 3
/** Its strength (2026-12-01, the author's asking: 50%; 0.85 at first). */
const HAND_OPACITY = 0.5
/**
 * Its way in, in screens of scroll after the bulb: [start, length]. It comes
 * after the light, and is whole just before 3_Model begins (`M3_TURN`).
 */
const HAND_IN = [0.1, 0.2]
/** The daylight picture's strength before and once the light has gone out. */
const REAL_FIRST = 0.85
const REAL_LAST = 0.1
/** Scroll, in screens: from the lamp's pin to the bulb (where Making's words are placed), and the room after it. */
const TO_LIGHT = 1.25
/**
 * The scene after the bulb, in screens of scroll (`a`), on a computer
 * (2026-12-01): the first words go `TEXT1_OUT`, the lamp, the hand and the
 * models `PART1_OUT`, the found wood comes `PART2_IN`, its words
 * `TEXT2_IN`, and the scene lets go at `RELEASE`. [start, length].
 */
const TEXT1_OUT = [1.2, 0.2]
const PART1_OUT = [1.35, 0.25]
const PART2_IN = [1.6, 0.25]
const TEXT2_IN = [1.65, 0.25]
const RELEASE = 2.15
/** 2.8 until 2026-12-01, when the found wood came into the scene. */
const ROOM = TO_LIGHT + RELEASE
const PHONE_TO_LIGHT = 0.7
/** The models' turns after the bulb, in screens of scroll: [start, length], and their strength. */
// Since 2026-12-01 the words are held beside the lamp while they turn, and the
// turn is the scroll's: front to profile over the length given.
const M1_TURN = [0.42, 0.7]
const M3_TURN = [0.3, 0.7]
const PHONE_M3_TURN = [0, 0.6]
/** Fainter since 2026-11-30 (the author's asking; 0.3 and 0.45 before). */
const M1_OPACITY = 0.2
const M3_OPACITY = 0.3
const FRAMES = 28
/**
 * The models turn on their own, no longer played by the scroll (2026-11-30,
 * the author's asking: "continuously, in a loop, elegant": there and back on a
 * cosine, 12s). Since 2026-12-01 (the author's asking: they seemed to turn
 * now and then "as if alive", and that was the interest) each turns at random
 * and on its own: it rests a while (`TURN_REST`, seconds), then turns to
 * another place in its quarter turn (28 frames, front to profile), at least
 * `TURN_MIN` frames away, easing out and in, over `TURN_BASE` plus
 * `TURN_PER_FRAME` a frame, and rests again. Each frame melts into the next
 * so the steps do not show. The scroll still brings them in and their
 * strength is still the scroll's. The turning runs only while one of them is
 * seen; with "reduce motion" asked for, they are played by the scroll as
 * before.
 *
 * The melting (the same day, the author's note: they flickered, going dim
 * slowly and bright again at once): two frames were laid one over the other
 * each at its share of alpha, which leaves the pair at 1 − f + f² of the
 * strength (75% halfway), so the model dimmed and brightened with every
 * frame it passed. They are now added (`lighter`), which is exactly the
 * one frame melting into the next, at full strength throughout.
 */
const TURN_REST = [0.8, 4.5]
/** Since 2026-12-01 the turn is the scroll's; left alone this long, a model looks about on its own (after a first rest of `IDLE_FIRST` s). */
const IDLE_MS = 1200
const IDLE_FIRST = [0.3, 1.4]
/** How quickly a model goes back to the scroll's place, ms (the time to cover about two thirds of the way). */
const FOLLOW_MS = 160
/** The found wood in the scene: the plate (1920 × 1190) and the part of it the frame is cut from, the branch and the knot. */
const PLATE = { w: 1920, h: 1190 }
const FOUND_VIEW = { x: 380, w: 1160 }
const FOUND_OPACITY = 0.85
const TURN_MIN = 6
const TURN_BASE = 1.1
const TURN_PER_FRAME = 0.11
/** The row's way in, as For Mind's (`STANDALONE_FROM`, `STANDALONE_TO` in categories-section.tsx). */
const ENTRY = [0.92, 0.5]
/**
 * From the earrings above to the lamp: the homepage's one distance between
 * sections (`--sec-gap`, categories-section.tsx), less the dark under the
 * earrings in their own picture (5.82% of its height, `--body-h`); the
 * lamp's daylight cut has no margin of its own (2026-11-30).
 */
const EARRINGS_FOOT = (149 / 2560).toFixed(4)
const LIT_FOOT = (190 / 2200).toFixed(4)

const F = "var(--sl-f)"
/** What is seen of the frame: all of it, or the screen's `SEEN_VH` where the frame is taller (2026-11-30, wide screens). */
const V = "var(--sl-v)"
const U = "var(--u)"
const CSS = `
.sl{--u:min(${U_VW.toFixed(4)}vw,${U_VH}vh);--sl-f:calc(${FRAME_H} * ${U});--sl-v:min(${F}, ${SEEN_VH}vh);
  --sl-pad:calc(var(--sec-gap, 20vh) - var(--body-h, 0px) * ${EARRINGS_FOOT});position:relative;padding-top:var(--sl-pad);overflow-x:clip}
.sl-space{opacity:0;will-change:opacity;position:absolute;left:0;top:calc(var(--sl-pad) + ${V} / 2);transform:translateY(-50%);z-index:2}
.sl-track{position:relative;height:calc(${V} + ${ROOM * 100}vh)}
/* Under the lamp, once it has let go, the one distance to the next section (the dark wood), less the dark at the lit picture's own foot
   (its floor ends at 2010 of 2200), less what of it the screen's height cuts off. */
/* Since 2026-12-01 the scene lets go on the found wood, which has no dark of its own at its foot. */
.sl{padding-bottom:var(--sec-gap, 20vh)}
.sl-pin{position:sticky;top:calc(50vh - ${V} / 2);height:${V};z-index:1;overflow:clip;background:#202020}
/* On the page's colour (2026-12-01): it fades out as a whole, and its lit picture's lighten keeps to its own ground. */
.sl-frame{position:absolute;top:calc((${V} - ${F}) * ${CROP_TOP});left:calc(50% - ${CUT_X} * ${U});width:calc(${FRAME_W} * ${U});height:${F};display:block;cursor:pointer;background:#202020}
.sl-cut{position:absolute;top:0;left:calc(${CUT_X} * ${U});width:min(50vw, calc(50 * ${U}));height:100%;overflow:hidden}
.sl-real{display:block;width:calc(50 * ${U});height:100%;max-width:none;opacity:${REAL_FIRST};will-change:opacity}
/* The lit picture over the page's colour with lighten, as the rows' pictures (categories-section.tsx): its dark is the page's, exactly. */
.sl-on{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .3s ease-in;mix-blend-mode:lighten}
.sl.lit .sl-on{opacity:1;transition:opacity .12s ease-out}
.sl-m{position:absolute;top:calc(${MODEL_TOP} * ${U});height:calc(${MODEL_H} * ${U});width:calc(${MODEL_W} * ${U});opacity:0;pointer-events:none;transform:scaleX(-1)}
.sl-m1{left:calc(${+(M1_X - MODEL_W / 2).toFixed(3)} * ${U});transform:none}
.sl-m3{left:calc(${+(M3_X - MODEL_W / 2).toFixed(3)} * ${U})}
.sl-hand{position:absolute;top:calc((${V} - ${F}) * ${CROP_TOP} + ${HAND_TOP} * ${U});left:calc(${TEXT_LEFT} - ${+(HAND.inkRight * HAND_S + HAND_GAP).toFixed(3)} * ${U});
  width:calc(${HAND_W} * ${U});height:calc(${HAND_H} * ${U});max-width:none;opacity:0;pointer-events:none;mix-blend-mode:lighten;will-change:opacity}
/* The found wood, where the daylight picture stood (2026-12-01). */
.sl-found{position:absolute;top:0;left:50%;width:min(50vw, calc(50 * ${U}));height:100%;display:block;opacity:0;pointer-events:none;will-change:opacity}
.sl-found svg{display:block;width:100%;height:100%}
/* The words: from where they used to stand (their middle ${TO_LIGHT} screens down the track) to the track's foot, held
   in the middle of the screen as tall as the pin, so they are held at the bulb and let go with the lamp. */
.sl-mk-track{position:absolute;left:0;right:0;top:calc(var(--sl-pad) + ${TO_LIGHT * 100}vh);height:calc(${V} + ${+((ROOM - TO_LIGHT) * 100).toFixed(2)}vh);z-index:2;pointer-events:none}
.sl-mk-stick{position:sticky;top:calc(50vh - ${V} / 2);height:${V};display:flex;flex-direction:column;justify-content:center}
.sl-making{pointer-events:none}
.sl-making a{pointer-events:auto}
.sl-passages{display:grid}
.sl-passages > div{grid-area:1 / 1}
.sl-p2{opacity:0}
.sl-p2 a{pointer-events:none}
.sl-explore{display:inline-flex;margin-top:26px;text-decoration:none}
.sl-explore .row-explore{margin-top:0}
/* The author's lines as given, whole (2026-12-01, the author's asking: parts of their own left too few words on a
   line). Only on a narrow computer screen, where the longest (about 370px) would run into 3_Model or the found
   wood, do they take parts of their own. */
@media (max-width:1299px){.sl-making .mp-part{display:block}}
@media (max-width:767px){
  .sl{--u:${PHONE_U}vw}
  .sl-space{position:static;transform:none;padding-bottom:28px}
  .sl-track{height:calc(${V} + ${PHONE_TO_LIGHT * 100}vh)}
  .sl-pin{top:${PHONE_PIN_TOP}px}
  .sl-frame{left:calc(${PHONE_CUT_LEFT}vw - ${CUT_X} * ${U})}
  .sl-cut{width:calc(${CUT_W} * ${U})}
  .sl-m1,.sl-hand{display:none}
  .sl-mk-track,.sl-mk-stick{position:static;height:auto;display:block}
  .sl-making{margin-top:24px}
  .sl-p2,.sl-found{display:none}
  .sl{padding-bottom:var(--sec-gap, 14vh)}
}
`

const clamp01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0)
const smooth = (x: number) => x * x * (3 - 2 * x)
const frameSrc = (size: number, model: number, i: number) =>
  `/images/making/heavy/${size}/${model}-${String(i).padStart(2, "0")}.avif`

export function SpaceLamp() {
  const rootRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const realRef = useRef<HTMLImageElement>(null)
  const wordsRef = useRef<HTMLDivElement>(null)
  const m1Ref = useRef<HTMLCanvasElement>(null)
  const m3Ref = useRef<HTMLCanvasElement>(null)
  const handRef = useRef<HTMLImageElement>(null)
  const frameRef = useRef<HTMLAnchorElement>(null)
  const foundRef = useRef<HTMLAnchorElement>(null)
  const mkTrackRef = useRef<HTMLDivElement>(null)
  const text1Ref = useRef<HTMLDivElement>(null)
  const text2Ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const track = trackRef.current
    const pin = pinRef.current
    const real = realRef.current
    const words = wordsRef.current
    const c1 = m1Ref.current
    const c3 = m3Ref.current
    const hand = handRef.current
    const frame = frameRef.current
    const found = foundRef.current
    const mkTrack = mkTrackRef.current
    const text1 = text1Ref.current
    const text2 = text2Ref.current
    if (!root || !track || !pin || !real || !words || !c1 || !c3) return
    const explore = text2?.querySelector<HTMLElement>("a") ?? null
    // The found wood's drawing, alive while the found wood is seen (2026-12-01).
    const foundLoop = found ? drawingLoop(Array.from(found.querySelectorAll<SVGElement>("[data-loop]")), loopReach) : null
    let foundOn = false
    // When the page last moved: a model left alone looks about on its own (`IDLE_MS`).
    let lastScroll = 0

    const spaceWords = root.querySelector<HTMLElement>(".sl-space")
    const phoneMq = matchMedia("(max-width: 767px)")
    // `at`: where the model stands in its turn, in frames; `scrollAt`: where the scroll puts it; `from`, `to`, `t0`, `dur`:
    // its own turn under way, left alone; `rest`: when it next sets off.
    type Model = {
      canvas: HTMLCanvasElement
      n: number
      frames: (HTMLImageElement | null)[]
      shown: number
      want: number
      o: number
      at: number
      scrollAt: number
      drawnAt: number
      from: number
      to: number
      t0: number
      dur: number
      rest: number
    }
    const rand = (a: number, b: number) => a + Math.random() * (b - a)
    const newModel = (canvas: HTMLCanvasElement, n: number): Model => ({
      canvas,
      n,
      frames: [],
      shown: -1,
      want: 0,
      o: 0,
      at: 0,
      scrollAt: 0,
      drawnAt: -1,
      from: 0,
      to: 0,
      t0: 0,
      dur: 0,
      rest: -1,
    })
    const models: Model[] = [newModel(c1, 1), newModel(c3, 3)]
    const stillMq = matchMedia("(prefers-reduced-motion: reduce)")
    let loadedFor = 0

    const draw = (m: Model) => {
      const img = m.frames[m.want]
      if (!img || m.shown === m.want) return
      const ctx = m.canvas.getContext("2d")
      if (!ctx) return
      if (m.canvas.width !== img.naturalWidth) {
        m.canvas.width = img.naturalWidth
        m.canvas.height = img.naturalHeight
      }
      ctx.clearRect(0, 0, m.canvas.width, m.canvas.height)
      ctx.drawImage(img, 0, 0)
      m.shown = m.want
    }

    // A frame between two: `x` in frames, the two either side laid one over the other by how near each is.
    const drawAt = (m: Model, x: number) => {
      const i = Math.min(FRAMES - 1, Math.max(0, Math.floor(x)))
      const j = Math.min(FRAMES - 1, i + 1)
      const f = x - i
      const a = m.frames[i]
      const b = m.frames[j]
      if (!a) return
      const ctx = m.canvas.getContext("2d")
      if (!ctx) return
      if (m.canvas.width !== a.naturalWidth) {
        m.canvas.width = a.naturalWidth
        m.canvas.height = a.naturalHeight
      }
      ctx.clearRect(0, 0, m.canvas.width, m.canvas.height)
      if (!b || j === i || f < 0.01) {
        ctx.globalAlpha = 1
        ctx.drawImage(a, 0, 0)
      } else if (f > 0.99) {
        ctx.globalAlpha = 1
        ctx.drawImage(b, 0, 0)
      } else {
        // Added, not laid over: (1 − f)·a + f·b, at full strength (see the melting, above).
        ctx.globalAlpha = 1 - f
        ctx.drawImage(a, 0, 0)
        ctx.globalCompositeOperation = "lighter"
        ctx.globalAlpha = f
        ctx.drawImage(b, 0, 0)
        ctx.globalCompositeOperation = "source-over"
        ctx.globalAlpha = 1
      }
      m.shown = -1
    }

    // Where a model goes next: somewhere else in its quarter turn, at least TURN_MIN frames away.
    const setOff = (m: Model, now: number) => {
      let to = m.at
      for (let k = 0; k < 12 && Math.abs(to - m.at) < TURN_MIN; k++) to = Math.round(rand(0, FRAMES - 1))
      if (Math.abs(to - m.at) < TURN_MIN) to = m.at < FRAMES / 2 ? FRAMES - 1 : 0
      m.from = m.at
      m.to = to
      m.t0 = now
      m.dur = (TURN_BASE + TURN_PER_FRAME * Math.abs(to - m.at)) * 1000
    }

    // The turning: runs while a model is seen and the lamp is on screen, stops by itself otherwise (the scroll starts it again).
    let spin = 0
    let last = 0
    const loop = (now: number) => {
      spin = 0
      const r = pin.getBoundingClientRect()
      if (r.bottom <= 0 || r.top >= window.innerHeight) {
        last = 0
        return
      }
      // Time stood still while the turning was stopped: what was under way goes on from where it was.
      const gap = last ? now - last : 0
      last = now
      const dt = gap > 0 ? Math.min(gap, 100) : 16
      // The page moving: each model goes to the scroll's place; left alone, it looks about on its own.
      const following = now - lastScroll < IDLE_MS
      let any = false
      models.forEach((m) => {
        if (gap > 100) {
          m.t0 += gap
          if (m.rest >= 0) m.rest += gap
        }
        if (!(m.o > 0)) return
        any = true
        if (following) {
          const d = m.scrollAt - m.at
          m.at = Math.abs(d) < 0.01 ? m.scrollAt : m.at + d * (1 - Math.exp(-dt / FOLLOW_MS))
          m.from = m.to = m.at
          m.rest = -1
        } else if (m.rest < 0) {
          m.from = m.to = m.at
          m.rest = now + rand(IDLE_FIRST[0], IDLE_FIRST[1]) * 1000
        } else if (m.from === m.to) {
          if (now >= m.rest) setOff(m, now)
        } else {
          const q = Math.min(1, (now - m.t0) / m.dur)
          m.at = m.from + (m.to - m.from) * smooth(q)
          if (q >= 1) {
            m.at = m.from = m.to
            m.rest = now + rand(TURN_REST[0], TURN_REST[1]) * 1000
          }
        }
        if (Math.abs(m.at - m.drawnAt) > 0.002) {
          drawAt(m, m.at)
          m.drawnAt = m.at
        }
      })
      if (any) spin = requestAnimationFrame(loop)
      else last = 0
    }
    const startLoop = () => {
      if (!spin && !stillMq.matches) spin = requestAnimationFrame(loop)
    }

    // The frames, once the section is near: the first of each, then the rest.
    const load = () => {
      const size = phoneMq.matches ? 540 : 800
      if (loadedFor === size) return
      loadedFor = size
      for (const m of models) {
        if (phoneMq.matches && m.n === 1) continue
        m.frames = new Array(FRAMES).fill(null)
        m.shown = -1
        m.drawnAt = -1
        for (let i = 0; i < FRAMES; i++) {
          const img = new Image()
          img.decoding = "async"
          img.onload = () => {
            if (loadedFor !== size) return
            m.frames[i] = img
            if (stillMq.matches) {
              if (i === m.want) draw(m)
            } else if (i === Math.floor(m.at) || i === Math.ceil(m.at)) {
              drawAt(m, m.at)
              m.drawnAt = m.at
            }
          }
          img.src = frameSrc(size, m.n, i)
        }
      }
    }
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && load(), { rootMargin: "150% 0px" })
    io.observe(track)

    let raf = 0
    let lit = false
    const paint = () => {
      raf = 0
      const phone = phoneMq.matches
      const vh = window.innerHeight
      const f = pin.offsetHeight
      const pinTop = phone ? PHONE_PIN_TOP : vh / 2 - f / 2
      // Where the bulb lights, as a value of `s`: Making's words' middle at
      // the screen's middle, or, on a phone, their top 24px under the lamp.
      // The words move with the page, so their distance from the track's top
      // is fixed; on a phone they follow the track, and the bulb lights just
      // as the lamp lets go.
      const tr = track.getBoundingClientRect()
      const wr = words.getBoundingClientRect()
      // How far the page has gone since the lamp was pinned (negative before).
      const s = pinTop - tr.top
      // On a computer (2026-12-01) the words are held from the moment their
      // middle is at the screen's: their track's top is then at the pin's.
      const ct = mkTrack ? mkTrack.getBoundingClientRect().top : wr.top
      const light = phone ? wr.top - tr.top - f - 24 : ct - tr.top
      const dim = clamp01(s / light)
      // Coming in as For Mind and For Body do (2026-11-30): the words and the
      // daylight picture by strength alone, as the picture's top comes from
      // 92% to 50% of the screen, eased (`ENTRY`).
      const e = clamp01((ENTRY[0] * vh - pin.getBoundingClientRect().top) / ((ENTRY[0] - ENTRY[1]) * vh))
      const entry = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2
      if (spaceWords) spaceWords.style.opacity = entry.toFixed(3)
      const on = s >= light
      // Gone once the bulb is on: the lit picture is laid on with lighten, and
      // the daylight, even at 10%, would show through its dark.
      const realO = on ? 0 : (REAL_FIRST - (REAL_FIRST - REAL_LAST) * dim) * entry
      real.style.opacity = realO.toFixed(3)
      if (on !== lit) {
        lit = on
        root.classList.toggle("lit", on)
      }
      const a = (s - light) / vh
      // The scene's two parts (2026-12-01): the lamp's, fading out, and the found wood's, fading in (a computer only).
      const ramp = (r: number[]) => smooth(clamp01((a - r[0]) / r[1]))
      const part1 = phone ? 1 : 1 - ramp(PART1_OUT)
      const part2 = phone ? 0 : ramp(PART2_IN)
      if (frame) {
        frame.style.opacity = part1 < 1 ? part1.toFixed(3) : ""
        frame.style.pointerEvents = part1 < 0.5 ? "none" : ""
      }
      if (text1) text1.style.opacity = phone ? "" : (1 - ramp(TEXT1_OUT)).toFixed(3)
      if (text2) text2.style.opacity = phone ? "" : ramp(TEXT2_IN).toFixed(3)
      if (explore) explore.style.pointerEvents = !phone && ramp(TEXT2_IN) > 0.5 ? "auto" : ""
      if (found) {
        found.style.opacity = (FOUND_OPACITY * part2).toFixed(3)
        found.style.pointerEvents = part2 > 0.5 ? "auto" : "none"
        // Its drawing alive from when it is well in until it has gone off the screen.
        const pr = pin.getBoundingClientRect()
        const seen = foundOn ? part2 > 0.02 && pr.bottom > 0 : part2 > 0.4 && pr.bottom > vh * 0.15
        if (seen !== foundOn) foundLoop?.setActive((foundOn = seen))
      }
      // The hand drawing: after the bulb, before the models (2026-12-01).
      if (hand) hand.style.opacity = (HAND_OPACITY * smooth(clamp01((a - HAND_IN[0]) / HAND_IN[1])) * part1).toFixed(3)
      const turns = phone ? [null, PHONE_M3_TURN] : [M1_TURN, M3_TURN]
      models.forEach((m, k) => {
        const t = turns[k]
        if (!t) return
        const p = clamp01((a - t[0]) / t[1])
        const o = a > t[0] ? (k ? M3_OPACITY : M1_OPACITY) * smooth(clamp01(p * 4)) * part1 : 0
        m.canvas.style.opacity = o.toFixed(3)
        // The turn is the scroll's (2026-12-01): front to profile over the turn's length.
        m.scrollAt = p * (FRAMES - 1)
        // Coming into sight, it stands where the scroll puts it.
        if (!(m.o > 0) && o > 0) {
          m.at = m.from = m.to = m.scrollAt
          m.rest = -1
        }
        m.o = o
        if (stillMq.matches) {
          m.want = Math.round(p * (FRAMES - 1))
          draw(m)
        }
      })
      startLoop()
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const onScroll = () => {
      lastScroll = performance.now()
      kick()
    }
    paint()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", kick)
    window.addEventListener("pageshow", kick)
    const onMq = () => {
      load()
      kick()
    }
    phoneMq.addEventListener("change", onMq)
    return () => {
      io.disconnect()
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", kick)
      window.removeEventListener("pageshow", kick)
      phoneMq.removeEventListener("change", onMq)
      cancelAnimationFrame(raf)
      cancelAnimationFrame(spin)
      foundLoop?.destroy()
    }
  }, [])

  return (
    <section ref={rootRef} className="sl" aria-label="For Space">
      <style>{CSS}</style>
      <style>{MAKING_PASSAGE_CSS}</style>
      <div className="sl-space row-words">
        <a href="/space" className="row-head">
          <span className="row-title">For Space</span>
          <span className="row-line">{SPACE_LINE}</span>
          <span className="row-explore">&rarr; Explore</span>
        </a>
      </div>
      <div ref={trackRef} className="sl-track">
        <div ref={pinRef} className="sl-pin">
          <a ref={frameRef} href="/space" aria-label="For Space" className="sl-frame">
            {/* The daylight picture from x 600 to the picture's right edge (2400 × 2200), in a window from the
                page's middle to its right edge (2026-11-30). */}
            <div className="sl-cut">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={realRef}
                className="sl-real"
                src="/images/home/heavy-real-wide-1440.avif"
                srcSet="/images/home/heavy-real-wide-960.avif 960w, /images/home/heavy-real-wide-1440.avif 1440w, /images/home/heavy-real-wide-1920.avif 1920w"
                sizes="(max-width: 767px) 85vw, 67vw"
                alt="Heavy Light, a lamp in reclaimed wood — For Space"
                width={1440}
                height={1320}
                decoding="async"
              />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="sl-on"
              src="/images/home/heavy-on-v3-2400.avif"
              srcSet="/images/home/heavy-on-v3-1200.avif 1200w, /images/home/heavy-on-v3-2400.avif 2400w"
              sizes="(max-width: 767px) 107vw, 84vw"
              alt=""
              width={2400}
              height={1760}
              decoding="async"
            />
            <canvas ref={m1Ref} className="sl-m sl-m1" aria-hidden />
            <canvas ref={m3Ref} className="sl-m sl-m3" aria-hidden />
          </a>
          {/* The hand drawing, left of Making's words, coming in after the bulb (2026-12-01). */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={handRef}
            className="sl-hand"
            src="/images/home/making-hand.avif"
            alt=""
            aria-hidden
            width={HAND.w}
            height={HAND.h}
            decoding="async"
          />
          {/* The found wood, coming in where the daylight picture stood as the lamp goes (2026-12-01; a computer only). */}
          <a ref={foundRef} href="/making" aria-label="Making" className="sl-found" tabIndex={-1}>
            <svg
              viewBox={`${FOUND_VIEW.x} 0 ${FOUND_VIEW.w} ${PLATE.h}`}
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label="A weathered branch standing in a bare autumn wood, a drawing on it"
            >
              <image
                href="/images/making/found-wood-plate.avif?v=2"
                x={0}
                y={0}
                width={PLATE.w}
                height={PLATE.h}
                preserveAspectRatio="none"
              />
              <FoundDrawing id="sl-tr" />
            </svg>
          </a>
        </div>
      </div>
      {/* Making's words: the title, held on a computer for the whole scene, and its two passages in one place, the
          first fading out and the second in (2026-12-01). On a phone, the first only, under the lamp. */}
      <div ref={mkTrackRef} className="sl-mk-track">
        <div className="sl-mk-stick">
          <div ref={wordsRef} className="sl-making row-words">
            <a href="/making" className="row-head">
              <span className="row-title">Making</span>
            </a>
            <div className="sl-passages">
              <div ref={text1Ref} className="sl-p1">
                <MakingPassage paragraphs={MAKING_DRAWN} />
              </div>
              <div ref={text2Ref} className="sl-p2">
                <MakingPassage paragraphs={MAKING_FOUND} />
                <a href="/making" className="sl-explore">
                  <span className="row-explore">&rarr; Explore</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

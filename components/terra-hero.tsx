"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import type React from "react"
import scene from "@/lib/terra-scene.json"
import { JULIUS, TRACK } from "@/lib/type"
import { hasScrollTimeline } from "@/lib/scroll-timeline"

/**
 * THE GROUND — the homepage's opening (2026-11-29, the author's brief; tried
 * that day at /terra beside the doors and kept as the homepage the same
 * evening, `app/page.tsx`; the doors are kept at /homepage-vechi). The author's render of a dark terrain, cut by the author
 * into two layers (the far wall, "FUNDALUL INDEPARTAT", and the ground, "PRIM
 * PLAN") with every pendant as its own whole-frame PNG. Written by
 * `scripts/terra-split.py` into `public/images/home/terra/` and
 * `lib/terra-scene.json`; everything here is placed by percentages of the
 * render's frame (3522 × 3000), so a picture may be at any size.
 *
 * What it does (the author's first brief, then the second of the same day):
 *  1. The whole render is shown, top to foot (the second brief): on a
 *     computer it fills the width and the opening is as tall as it is (at
 *     least a screen); on a phone it is the author's window's width
 *     ("homepage_new_mobile", found in the render by the script) and the
 *     render's whole height. While the pendants come up the picture is held
 *     on the screen (`position: sticky`, the fifth brief) for `PIN_VH` of
 *     scroll, the page scrolling natively all the while; nothing slows or
 *     carries the scroll.
 *  2. Depth: as the page scrolls down the far wall goes down slower than the
 *     ground (`DEPTH`), a scroll-tied animation played by the browser
 *     (`animation-timeline: scroll()`), never written from a scroll handler:
 *     see "Scroll choreography" in CLAUDE.md. Where the browser cannot play
 *     it (Safari before 26, the iPhone 8) the wall simply stays: the calmer
 *     version, as the rest of the site does there.
 *  3. Gold dots in trains along the author's lines on the far wall ("TRASEE
 *     FUNDAL"), as the motes in the burnt trunk's crevices (`pandov-grain.js`)
 *     but darker, blurred like the wall and faint (the second brief), fewer,
 *     each train going either way along its line. Under the pointer a train
 *     hurries; a click on the ground sends more of them, quicker, for a while
 *     (two waves at most).
 *  4. The ground is empty when the page opens (the second brief). The
 *     pendants come up out of their cracks with the scroll, the far ones
 *     first and the near ones last, each over its own stretch of scroll, and
 *     go back down into the ground as the page is scrolled back up (the third
 *     brief: tied to the scroll, not played at once). The rise is a
 *     scroll-tied animation played by the browser (`animation-timeline:
 *     scroll(root)`, each pendant's stretch in `--r0`/`--r1`), never written
 *     from a scroll handler. Where the browser cannot (Safari before 26, the
 *     iPhone 8) each plays its rise in its own time once the page passes the
 *     middle of its stretch, and sinks again once it is back above it: the
 *     calmer version. Each is clipped at the lip the author drew for it
 *     ("limite iesire pamant"), so it comes up from inside the ground, dark
 *     at first and coming to its own light as it rises (`DARK`), and none
 *     begins before its ground is on the screen (`SEEN_AT`; the fourth
 *     brief); then it hangs there, barely breathing (`FLOAT`).
 *  5. Of the collections' pieces (Second Wind, Satori) only half come up,
 *     chosen anew at every load (`HALF`); on a phone, half of those in its
 *     window. Emperor always comes up, the composition's centre (`ALWAYS`).
 *     The ones far back all come up.
 *  6. Each one's shadow is born with it: Emperor's shadow from the render
 *     ("umbra generica"), scaled to the pendant, growing from the tip leftward,
 *     level. Far back it is softer, fainter and shorter (`terra-split.py`).
 *  7. Over a collection's piece it rises a little, floats up and down and
 *     brightens a little, and its name shows; the others stay as they are
 *     (the third brief: they used to dim). A click opens its page. On a touch screen the first tap shows the name, the
 *     second opens the page. A phone loads only what lies in its window.
 *     Seven far-back pieces do the same with no name and open Body
 *     (`BACK_LINKED`, 2026-11-30). A click sends every pendant up off the
 *     screen, gathering speed, the clicked one first (`FLY`), then the page opens.
 *  8. On a computer with a mouse the far wall's lines run only where the
 *     pointer crosses them (`HOVER_DOTS`, 2026-11-30); on a phone by themselves.
 *
 * Everything that moves is a transform or an opacity on its own small layer,
 * played by the browser; the dots are the one canvas, and it sleeps while the
 * opening is off the screen.
 */

type Pendant = {
  id: string
  kind: "front" | "back"
  name: string | null
  href: string | null
  src: string
  x: number
  y: number
  w: number
  h: number
  tip: number[]
  box: number[]
  clip: number[][]
  rise: number
  shadow: number[]
  /** none on the dark hill (`HILL` in `scripts/terra-split.py`) */
  noShadow?: boolean
}

const S = scene as unknown as {
  w: number
  h: number
  groundTop: number
  phone: { x: number; y: number; w: number; h: number }
  phoneFarTop: number
  trailsBox: number[]
  pendants: Pendant[]
  trails: number[][]
  sparks: Spark[]
}
/** A place sparks come out of (`terra-split.py`, the author's "locuri scantei"). */
type Spark = { x: number; y0: number; y1: number; wall: boolean; depth: number; wait?: boolean }

const DIR = "/images/home/terra/"
/** A picture a phone is given instead of one that lies outside its window, so it is never downloaded. */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"

/**
 * How far the far wall goes down for each pixel of scroll: `pre` until the
 * ground is pinned, `pin` while it is held (2026-11-29, the author's sixth
 * brief: the depth was far too strong, 30vh over 250vh, and kept drifting
 * while the ground stood; now gentler, and barely moving once the ground is
 * held). Two animations, on the wall and on a layer inside it, over the two
 * stretches of scroll, whose ends the page measures (`--pin0`, `--pin1`).
 */
const DEPTH = { pre: 0.07, pin: 0.012 }
/**
 * The pin (2026-11-29, the author's fifth brief: the sequence went by too
 * fast; slowing the scroll itself was turned down, the site's rule since
 * 2026-11-22). The picture is held on the screen by `position: sticky`, with
 * the row's middle at `FOCUS` of the screen, for `PIN_VH` of ordinary scroll
 * (`PIN_PHONE_VH` on a phone) while the pendants come up; then the page goes
 * on. The page scrolls natively all the while: only the picture stands.
 */
const FOCUS = 0.55
/**
 * The pin's length is the pendants' rise plus the pause after it
 * (`PAUSE_PX`): `PIN_VH` of the screen for the rise, as before, plus the
 * pause in px (2026-12-01: until then 130vh / 100svh, of which 55% of a
 * screen was the pause).
 */
const PIN_VH = 75
const PIN_PHONE_VH = 45
/**
 * The pendants are all up before the pin lets go: this much of a screen
 * before. 0.15 until 2026-11-30, when the author found it took too many
 * scrolls before the jewellery came up out of the ground: now they are all up
 * with half a screen of the pin still to go (the ground held, everything
 * standing), the pin itself 20vh shorter (`PIN_VH` 150 → 130, a phone's
 * 120 → 100), and each begins as soon as its crack is on the screen
 * (`SEEN_AT` 0.85 → 1).
 */
/**
 * 2026-12-01 (the author's report: after the pendants were up, several turns
 * of the wheel went by, 5 to 7, more on a tall screen, before the page moved
 * on): the pause after the last one is up is now `PAUSE_PX`, about two turns
 * of the wheel and the same on every screen, instead of `DONE_BEFORE` (0.55)
 * of a screen. The pin is shorter by just as much, so the pendants come up
 * at the same pace as before: only the wait at the end is shorter. Kept
 * short rather than taken away, so the last piece settles before they all
 * lift off (its ease-out would otherwise run into the lift-off's ease-in).
 */
const PAUSE_PX = 200
/**
 * The far wall squeezed (2026-11-29, the author's idea, to show the ground in
 * the first screen and so invite the scroll): the wall and its lines (never
 * the ground, the pendants or the cracks) are pressed down towards the
 * horizon (`HORIZON`, held in place) by as much as it takes for the row's lips
 * (`LIP`, of the render's height) to stand `LIP_AT` down the first screen, and
 * never by more than `MAX_CUT` of the render's height (30% of the wall). The
 * wall keeps all of itself, a little flatter; the stage is that much shorter.
 * It is all CSS (`--cut`), placed before any script runs.
 */
const HORIZON = 2000 / 3000
const LIP = 0.75
const LIP_AT = 0.85
const MAX_CUT = 0.2
/** The calmer version's played rise, in seconds, and its ease (no overshoot). */
const RISE = { back: 2.6, front: 2.3, ease: "cubic-bezier(.3,.1,.2,1)" }
/**
 * The rise tied to the scroll eases out (2026-11-29, the author's asking: it
 * stopped too abruptly): along its stretch a pendant comes up at the scroll's
 * pace at first and slows over the last part, settling into its place as if
 * by its own weight. The same curve on its shadow.
 */
const SETTLE = "cubic-bezier(.25,.55,.25,1)"
/**
 * Where each comes up. The pendants are ranked by depth (how low the tip
 * stands in the render: lower is nearer). Each rises over its own stretch of
 * scroll, `STRETCH` of the screen's height (within `STRETCH_PX`), and the
 * stretches are spread, overlapping, the far ones first, from the first
 * scroll (`START_PX`) to `PAUSE_PX` before the pin lets go.
 */
const START_PX = 0
/**
 * No pendant begins before it is on the screen (2026-11-29, the author's
 * fourth brief: on a wide screen the opening is much taller than the screen,
 * and the far ones had already come up by the time their ground scrolled into
 * view): the stretches start once the row's first lip is `SEEN_AT` down the
 * screen, and each one's own once its own lip is.
 */
const SEEN_AT = 1
/**
 * Coming up out of the crack each starts a little darker and comes to its own
 * light as it rises (the fourth brief). 0.3 at first: far too dark, the
 * author found, as the heads came out; now a subtle shade.
 */
const DARK = 0.75
const STRETCH = 0.4
const STRETCH_PX = [200, 440]
/**
 * Lift-off (2026-11-29, the author's asking): once the pin lets go and the
 * page moves on, the collections' pieces go on up, faster than the page,
 * over `LIFT.overVh` of scroll, by `LIFT.vh` of the screen (the nearer, the
 * more: `[far, near]`), gathering speed as they go (ease-in); their shadows
 * fade out over the first `LIFT.shadowVh`. The far pieces stay. Tied to the
 * scroll (scroll-timeline); the calmer version (Safari before 26) has none.
 */
const LIFT = { vh: [24, 46], overVh: 90, shadowVh: 35, ease: "cubic-bezier(.45,0,.85,.55)" }
const FRONT_TIPS = S.pendants.filter((p) => p.kind === "front").map((p) => p.tip[1])
const liftOf = (p: Pendant) => {
  const lo = Math.min(...FRONT_TIPS), hi = Math.max(...FRONT_TIPS)
  // the far-back pieces that are links stand higher than the row: they go up
  // less (down to half the nearest's reach under the far end), as far things do
  const d = Math.max(-0.5, (p.tip[1] - lo) / (hi - lo || 1))
  return `-${(LIFT.vh[0] + (LIFT.vh[1] - LIFT.vh[0]) * d).toFixed(1)}vh`
}
/**
 * Seven of the far-back pieces (`1_spate` … `7_spate`) answer like the
 * collections' pieces (2026-11-30, the author's asking): over one it lifts,
 * floats and brightens, a click opens Body, and it goes up at the lift-off;
 * but no name shows. `8_spate`, `9` and the hill's silhouettes stay as they are.
 */
const BACK_LINKED = new Set(["1-spate", "2-spate", "3-spate", "4-spate", "5-spate", "6-spate", "7-spate"])
const BACK_HREF = "/body"
const hrefOf = (p: Pendant) => (p.kind === "front" ? p.href : BACK_LINKED.has(p.id) ? BACK_HREF : null)
/**
 * The flight (2026-11-30, the author's asking): a click on a piece sends every
 * pendant up off the screen, gathering speed (ease-in), the clicked one first
 * and the others straight after it, the nearer to it the sooner (`after` +
 * up to `spread` s by the distance across), each over `dur` s (a little
 * varied); the shadows and names fade; the page opens at `navMs`. It is the
 * CSS `translate` property on each clipped box, apart from the `transform` the
 * scroll's lift-off animates, so the two never fight. Not under reduced motion.
 */
const FLY = { dur: 0.95, vary: 0.2, after: 0.06, spread: 0.32, navMs: 1050, ease: "cubic-bezier(.6,0,.9,.4)" }
/** The calmer version: several passed in one scroll come up a little apart. */
const STAGGER_S = 0.14
/** Over a collection's piece: how far it rises, how far it then floats up and down, how much brighter. */
const HOVER = { lift: 3, bob: 2, bobS: 2.6, bright: 1.18 }
/** The share of the collections' pieces that come up at each load. */
const HALF = 0.5
/**
 * Always one of them, whatever the draw: Emperor, the middle of the
 * composition, on a computer and on a phone alike (2026-11-29, the author's
 * asking: the others are drawn to keep the composition simple, Emperor is its
 * centre).
 */
const ALWAYS = "emperor-of-nothingness"
/** The float after: how far up, in the pendant's own heights, and the length of a breath (s). */
const FLOAT = { up: 1.2, from: 6.5, to: 9 }
/** The shadows' strength, near and far. */
const SHADOW = { front: 1, back: 0.35 }

const pc = (v: number, of: number) => `${((v / of) * 100).toFixed(4)}%`
const box = (x: number, y: number, w: number, h: number): React.CSSProperties => ({
  left: pc(x, S.w),
  top: pc(y, S.h),
  width: pc(w, S.w),
  height: pc(h, S.h),
})

/** Whether a pendant lies in the phone's window (its middle within it). */
const inPhone = (p: Pendant) => {
  const cx = p.x + p.w / 2
  return cx > S.phone.x && cx < S.phone.x + S.phone.w
}
/** On a phone the names stand a little under the lowest tip in the window. */
const PHONE_LABEL_Y = Math.max(...S.pendants.filter(inPhone).map((p) => p.tip[1])) + 190

// Near is drawn over far: the nearer a pendant's tip, the later.
const ORDER = S.pendants.slice().sort((a, b) => a.tip[1] - b.tip[1])
const FLOATS = new Map(
  ORDER.map((p, i) => [p.id, { dur: FLOAT.from + ((i * 37) % 25) / 10, delay: -((i * 1.7) % 6) }] as const),
)

/* ---------------------------------------------------------------- the layout
 * The opening is as tall as the render at its width (at least a screen), and
 * the render stands at its foot: on a screen taller than the render the dark
 * over it reads as the wall going on up. Placed by container units (cqw: the
 * opening's width) before any script runs.
 *  - Computer: the render fills the width.
 *  - Phone (under 768px): the author's window's width fills it, the render's
 *    whole height under it.
 */
const P = S.phone
const RATIO = S.h / S.w
/** The row's middle, as a share of the render's height: of all the pendants, and of those in the phone's window. */
const rowMid = (ps: Pendant[]) => (Math.min(...ps.map((p) => p.y)) + Math.max(...ps.map((p) => p.tip[1]))) / 2 / S.h
const MID = rowMid(S.pendants)
const MID_PHONE = rowMid(S.pendants.filter(inPhone))
/** The stage's sticky top: the row's middle at FOCUS of the screen, never lower than the stage's natural place. */
const stickTop = (mid: number) =>
  `min(0px, calc(100svh * ${FOCUS} - var(--stH) + var(--sh) * ${(1 - mid).toFixed(5)}))`
/** The squeeze and the stage's height, from the render's height on the page (`--sh`). */
const SQUEEZE = `--cut:clamp(0px, calc(var(--sh) * ${LIP} - ${LIP_AT * 100}svh), calc(var(--sh) * ${MAX_CUT}));
  --stH:max(calc(var(--sh) - var(--cut)), 100svh)`
/** A box of the far wall, squeezed: its top at the cut, the horizon where it was. */
const squeezed = (tb = 1) =>
  `top:var(--cut);height:calc((100% - var(--cut) * ${(1 / HORIZON).toFixed(4)}) * ${tb.toFixed(5)})`
const CSS = `
.tr-hero{position:relative;width:100%;background:#202020;container-type:inline-size;isolation:isolate}
.tr-stage{position:sticky;overflow:hidden;--sh:calc(100cqw * ${RATIO.toFixed(6)});${SQUEEZE};height:var(--stH);top:${stickTop(MID)}}
.tr-scene{position:absolute;left:0;bottom:0;width:100cqw;height:var(--sh)}
.tr-pin{height:calc(${PIN_VH}vh + ${PAUSE_PX}px)}
@media (max-width:767px){
  .tr-stage{--sh:calc(100cqw * ${(S.h / P.w).toFixed(6)});${SQUEEZE};top:${stickTop(MID_PHONE)}}
  .tr-scene{width:calc(100cqw * ${(S.w / P.w).toFixed(6)});left:calc(100cqw * ${(-P.x / P.w).toFixed(6)})}
  .tr-pin{height:calc(${PIN_PHONE_VH}svh + ${PAUSE_PX}px)}
  .tr-nophone{display:none}
}
.tr-scene img{position:absolute;display:block;max-width:none;user-select:none;-webkit-user-drag:none}
.tr-far,.tr-ground,.tr-shadows,.tr-labels{position:absolute;inset:0;pointer-events:none}
.tr-far img.tr-far-img{left:0;width:100%;${squeezed()}}
.tr-ground img{left:0;top:${pc(S.groundTop, S.h)};width:100%;height:${pc(S.h - S.groundTop, S.h)}}
@media (max-width:767px){
  .tr-far img.tr-far-img{left:${pc(P.x, S.w)};width:${pc(P.w, S.w)};${squeezed()}}
  .tr-ground img{left:${pc(P.x, S.w)};width:${pc(P.w, S.w)}}
}
.tr-sparks{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}
.tr-dots{position:absolute;left:0;width:100%;${squeezed(S.trailsBox[3] / S.h)};filter:blur(1px) drop-shadow(0 0 2px rgba(184,148,80,.22))}
@supports (animation-timeline: scroll()){
  .tr-far{animation:tr-depth-a linear both;animation-timeline:scroll(root);animation-range:0px var(--pin0,300px)}
  .tr-far-in{animation:tr-depth-b linear both;animation-timeline:scroll(root);animation-range:var(--pin0,300px) var(--pin1,1600px)}
}
@keyframes tr-depth-a{from{transform:translateY(0)}to{transform:translateY(calc(var(--pin0,300px) * ${DEPTH.pre}))}}
@keyframes tr-depth-b{from{transform:translateY(0)}to{transform:translateY(calc((var(--pin1,1600px) - var(--pin0,300px)) * ${DEPTH.pin}))}}
.tr-far-in{position:absolute;inset:0}
/* the opening's top and foot meet the page's #202020 exactly, whatever the encoder did */
.tr-edge{position:absolute;left:0;right:0;pointer-events:none;z-index:70}
.tr-edge.t{top:0;height:8%;background:linear-gradient(#202020,rgba(32,32,32,0))}
.tr-edge.b{bottom:0;height:7%;background:linear-gradient(rgba(32,32,32,0),#202020)}

.tr-p{position:absolute}
.tr-off{display:none !important}
.tr-rise{position:absolute;transition-property:transform,filter;will-change:transform}
.tr-play .tr-rise{filter:brightness(${DARK})}
.tr-play .tr-up .tr-rise,.tr-now .tr-up .tr-rise{transform:translateY(0) !important;filter:brightness(1)}
@supports (animation-timeline: scroll()){
  .tr-scrub .tr-rise{animation:tr-rise ${SETTLE} both;animation-timeline:scroll(root);animation-range:var(--r0) var(--r1)}
  .tr-scrub .tr-sh{animation:tr-shadow ${SETTLE} both;animation-timeline:scroll(root);animation-range:var(--r0) var(--r1)}
  /* lift-off: the whole clipped box goes up (its lip under it, so nothing is cut) */
  .tr-scrub .tr-p.tr-front,.tr-scrub .tr-lw{animation:tr-lift-off ${LIFT.ease} both;animation-timeline:scroll(root);
    animation-range:var(--pin1,1600px) calc(var(--pin1,1600px) + ${LIFT.overVh}vh)}
  .tr-scrub .tr-shp.tr-shf{animation:tr-shade-out linear both;animation-timeline:scroll(root);
    animation-range:var(--pin1,1600px) calc(var(--pin1,1600px) + ${LIFT.shadowVh}vh)}
}
@keyframes tr-rise{from{transform:translateY(var(--rise));filter:brightness(${DARK})}to{transform:translateY(0);filter:brightness(1)}}
@keyframes tr-shadow{from{transform:scaleX(0);opacity:0}to{transform:scaleX(1);opacity:var(--op)}}
@keyframes tr-lift-off{from{transform:translateY(0)}to{transform:translateY(var(--asc))}}
@keyframes tr-shade-out{from{opacity:1}to{opacity:0}}
.tr-lw{position:absolute;width:0;height:0}
.tr-float{width:100%;height:100%;animation:tr-float ease-in-out infinite}
.tr-lift{width:100%;height:100%;transition:transform .8s cubic-bezier(.3,.6,.3,1)}
.tr-bob{width:100%;height:100%;transition:--bob .9s ease}
.tr-front .tr-bob{animation:tr-bob ${HOVER.bobS}s ease-in-out infinite}
.tr-lift img{left:0;top:0;width:100%;height:100%;transition:filter .6s ease}
.tr-lift a{position:absolute;inset:0;display:block}
@keyframes tr-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-${FLOAT.up}%)}}
/* over a piece: it rises, floats up and down (the float's reach is a
   registered property, so it grows and settles back smoothly), and brightens */
@property --bob{syntax:'<percentage>';inherits:false;initial-value:0%}
@keyframes tr-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(calc(var(--bob) * -1))}}
.tr-on .tr-lift{transform:translateY(-${HOVER.lift}%)}
.tr-on .tr-bob{--bob:${HOVER.bob}%}
.tr-on .tr-lift img{filter:brightness(${HOVER.bright})}

.tr-sh{position:absolute;transform-origin:100% 50%;transform:scaleX(0);opacity:0;
  transition-property:transform,opacity;transition-timing-function:cubic-bezier(.3,.5,.3,1)}
.tr-play .tr-sh.tr-up,.tr-now .tr-sh.tr-up{transform:scaleX(1);opacity:var(--op)}
/* the shadow pales as its piece rises over it: on its wrapper, which no animation drives */
.tr-shp{position:absolute;inset:0;display:block;transition:opacity .8s ease}
.tr-shp.tr-on{opacity:.6}

.tr-label{position:absolute;transform:translate(-50%,-100%);margin-top:-6px;white-space:nowrap;text-align:center;
  font-family:${JULIUS};font-size:12px;letter-spacing:${TRACK};text-transform:uppercase;color:#dcdcdc;
  opacity:0;transition:opacity .5s ease,transform .5s ease;padding-left:${TRACK}}
.tr-label::after{content:"";display:block;width:28px;height:1px;margin:9px auto 0;background:rgba(200,170,110,.55)}
.tr-label.tr-on{opacity:1;transform:translate(-50%,calc(-100% - 6px))}
.tr-labels-phone{display:none}
@media (max-width:767px){
  .tr-labels{display:none}
  .tr-labels-phone{display:block;position:absolute;width:0;height:0;z-index:60;pointer-events:none}
  .tr-labels-phone .tr-label{left:0;top:0;margin-top:0}
}
.tr-now .tr-rise,.tr-now .tr-sh{transition:none !important}
/* the flight: every pendant's box goes up off the screen, gathering speed */
.tr-go{pointer-events:none}
.tr-go .tr-p{translate:0 calc(-100vh - 100%);transition:translate var(--fd,${FLY.dur}s) ${FLY.ease} var(--fdl,0s)}
.tr-go .tr-shp{opacity:0 !important;transition:opacity .45s ease}
.tr-go .tr-label{opacity:0 !important;transition:opacity .3s ease}
@media (prefers-reduced-motion: reduce){
  .tr-float,.tr-front .tr-bob{animation:none}
  .tr-pin{height:0}
  .tr-far,.tr-far-in{animation:none !important}
}
`

/** A fresh shuffle (each load chooses again). */
function shuffle<T>(a: T[]): T[] {
  const out = a.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function TerraHero() {
  const rootRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sparkRef = useRef<HTMLCanvasElement>(null)
  const [hover, setHover] = useState<string | null>(null)
  // The collections' pieces that do not come up at this load; null until the
  // page has chosen (in the browser), when every pendant is still under the ground.
  const [off, setOff] = useState<Set<string> | null>(null)
  // How the rise is played: tied to the scroll by the browser ("scrub"), or
  // played in its own time once a mark is passed ("play", Safari before 26),
  // or all up at once under reduced motion ("now"); "wait" until chosen.
  const [mode, setMode] = useState<"wait" | "scrub" | "play" | "now">("wait")
  // scrub: each pendant's stretch of scroll, in px from the top of the page
  const [ranges, setRanges] = useState<ReadonlyMap<string, readonly [number, number]>>(() => new Map())
  // play and now: the pendants up at present, and each one's delay (s).
  // Kept by React, not as classes put on by hand: React writes the whole
  // class list on every render (a hover), and a class it did not know of was
  // taken off, sending the pendant back under the ground.
  const [risen, setRisen] = useState<ReadonlySet<string>>(() => new Set())
  const delays = useRef(new Map<string, number>())
  const touchRef = useRef(false)
  // the flight: the piece clicked, while every pendant goes up (`FLY`)
  const router = useRouter()
  const [go, setGo] = useState<Pendant | null>(null)
  const goTimer = useRef(0)
  useEffect(() => {
    // back to the page from the browser's cache: everything in its place again
    const back = (e: PageTransitionEvent) => {
      if (e.persisted) setGo(null)
    }
    window.addEventListener("pageshow", back)
    return () => {
      window.removeEventListener("pageshow", back)
      clearTimeout(goTimer.current)
    }
  }, [])
  const fly = (p: Pendant, href: string) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(href)
      return
    }
    router.prefetch(href)
    setHover(null)
    setGo(p)
    clearTimeout(goTimer.current)
    goTimer.current = window.setTimeout(() => router.push(href), FLY.navMs)
  }
  /** Each pendant's flight: the clicked one at once, the others the sooner the nearer to it. */
  const flightOf = (p: Pendant, i: number): React.CSSProperties => {
    if (!go) return {}
    const dur = FLY.dur + (((i * 53) % 10) / 10 - 0.5) * FLY.vary
    if (p.id === go.id) return { "--fd": `${FLY.dur}s`, "--fdl": "0s" } as React.CSSProperties
    const d = Math.abs(p.tip[0] - go.tip[0]) / S.w
    return { "--fd": `${dur.toFixed(2)}s`, "--fdl": `${(FLY.after + d * FLY.spread).toFixed(3)}s` } as React.CSSProperties
  }

  // Choose this load's half of the collections' pieces: of all ten on a
  // computer, of those in the window on a phone.
  useEffect(() => {
    const phone = matchMedia("(max-width: 767px)").matches
    const front = S.pendants.filter((p) => p.kind === "front" && (!phone || inPhone(p)))
    const keep = Math.ceil(front.length * HALF)
    const always = front.filter((p) => p.id === ALWAYS)
    const drawn = shuffle(front.filter((p) => p.id !== ALWAYS)).slice(0, Math.max(0, keep - always.length))
    const on = new Set([...always, ...drawn].map((p) => p.id))
    setOff(new Set(front.filter((p) => !on.has(p.id)).map((p) => p.id)))
  }, [])

  // The rise. Each pendant's stretch of scroll is worked out from where the
  // row stands on the page, again on a resize. Tied to the scroll, the
  // browser plays it from those numbers; in the calmer version a scroll
  // listener only compares `scrollY` with the middles of the stretches and
  // starts or reverses each one's played rise.
  useEffect(() => {
    const root = rootRef.current
    const sceneEl = sceneRef.current
    const stage = stageRef.current
    if (!root || !sceneEl || !stage || !off) return
    const phone = matchMedia("(max-width: 767px)").matches
    const list = ORDER.filter((p) => !off.has(p.id) && (!phone || inPhone(p)))
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRisen(new Set(list.map((p) => p.id)))
      setMode("now")
      return
    }
    const scrub = hasScrollTimeline() && window.CSS.supports("animation-timeline: scroll()")
    let spans: [number, number][] = []
    const measure = () => {
      const V = window.innerHeight
      const y = window.scrollY
      const top = root.getBoundingClientRect().top + y
      // the pin: from where the stage stops (its sticky top reached) for as
      // long as the room under it lasts
      const stick = parseFloat(getComputedStyle(stage).top) || 0
      const pinFrom = top - stick
      const pinTo = pinFrom + Math.max(0, root.offsetHeight - stage.offsetHeight)
      // the far wall's two stretches (its depth)
      root.style.setProperty("--pin0", `${Math.round(pinFrom)}px`)
      root.style.setProperty("--pin1", `${Math.round(pinTo)}px`)
      const sceneTop = top + (sceneEl.getBoundingClientRect().top - stage.getBoundingClientRect().top)
      const k = sceneEl.getBoundingClientRect().height / S.h
      // where each one's lip comes `SEEN_AT` down the screen (by the pin at the latest)
      const seen = list.map((p) => Math.max(0, Math.min(pinFrom, sceneTop + p.tip[1] * k - SEEN_AT * V)))
      const L = Math.min(STRETCH_PX[1], Math.max(STRETCH_PX[0], STRETCH * V))
      const from = Math.max(START_PX, Math.min(...seen))
      const end = Math.max(pinTo - PAUSE_PX, from + L + 0.3 * V)
      const n = list.length
      spans = list.map((_, i) => {
        const a = Math.max(from + (end - L - from) * (n > 1 ? i / (n - 1) : 0), seen[i])
        return [Math.round(a), Math.round(a + L)]
      })
    }
    if (scrub) {
      const apply = () => {
        measure()
        setRanges(new Map(list.map((p, i) => [p.id, spans[i]] as const)))
      }
      apply()
      setMode("scrub")
      window.addEventListener("resize", apply)
      return () => window.removeEventListener("resize", apply)
    }
    // the calmer version
    measure()
    setMode("play")
    const up = new Set<string>()
    let raf = 0
    const check = () => {
      raf = 0
      const y = window.scrollY
      let k = 0
      let changed = false
      list.forEach((p, i) => {
        const mark = (spans[i][0] + spans[i][1]) / 2
        if (!up.has(p.id) && y >= mark) {
          up.add(p.id)
          delays.current.set(p.id, k++ * STAGGER_S)
          changed = true
        } else if (up.has(p.id) && y < mark - 24) {
          up.delete(p.id)
          delays.current.set(p.id, 0)
          changed = true
        }
      })
      if (changed) setRisen(new Set(up))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    const onResize = () => {
      measure()
      onScroll()
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onResize)
    check()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onResize)
    }
  }, [off])

  // The dots on the far wall.
  useEffect(() => {
    const root = rootRef.current
    const cv = canvasRef.current
    const sp = sparkRef.current
    if (!root || !cv || !sp) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    return runDots(root, cv, sp)
  }, [])

  // A tap elsewhere on a touch screen puts the name away.
  useEffect(() => {
    const out = (e: PointerEvent) => {
      if (!(e.target as Element)?.closest?.(".tr-lift a")) setHover(null)
    }
    document.addEventListener("pointerdown", out)
    return () => document.removeEventListener("pointerdown", out)
  }, [])

  // Only a mouse hovers: a finger's first tap shows the name (see the click).
  const enter = (id: string) => (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") setHover(id)
  }
  const leave = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") setHover(null)
  }
  // Not yet chosen, or not chosen: a collection's piece left under the ground.
  const isOff = (p: Pendant) => p.kind === "front" && (off === null ? false : off.has(p.id))

  return (
    <section
      ref={rootRef}
      className={`tr-hero${mode === "wait" ? "" : ` tr-${mode}`}${go ? " tr-go" : ""}`}
      // `opacity` in the inline style keeps `pandov-fx.js`'s soft entrance off
      // everything in here: it leaves alone what the site already animates.
      style={{ opacity: 1 }}
      aria-label="Pandov pendants rising out of the ground"
      onPointerDown={(e) => {
        touchRef.current = e.pointerType !== "mouse"
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="tr-stage" ref={stageRef}>
      <div className="tr-scene" ref={sceneRef}>
        <div className="tr-far">
          <div className="tr-far-in">
            <picture>
              <source media="(max-width: 767px)" srcSet={`${DIR}far-phone.avif`} />
              <img className="tr-far-img" src={`${DIR}far.avif`} alt="" fetchPriority="high" />
            </picture>
            <canvas ref={canvasRef} className="tr-dots" />
          </div>
        </div>
        <div className="tr-ground">
          <picture>
            <source media="(max-width: 767px)" srcSet={`${DIR}ground-phone.webp`} />
            <img src={`${DIR}ground.webp`} alt="" fetchPriority="high" />
          </picture>
        </div>

        {/* the sparks: over the ground and its shadows, under the pendants */}
        <canvas ref={sparkRef} className="tr-sparks" />

        <div className="tr-shadows">
          {ORDER.filter((p) => !p.noShadow).map((p) => {
            const dur = p.kind === "back" ? RISE.back : RISE.front
            const [x, y, w, h] = p.shadow
            const r = ranges.get(p.id)
            return (
              <picture key={p.id} className={`tr-shp${hrefOf(p) ? " tr-shf" : ""}${hover === p.id ? " tr-on" : ""}`}>
                {!inPhone(p) && <source media="(max-width: 767px)" srcSet={BLANK} />}
                <img
                  className={`tr-sh${inPhone(p) ? "" : " tr-nophone"}${isOff(p) ? " tr-off" : ""}${risen.has(p.id) ? " tr-up" : ""}`}
                  src={`${DIR}${p.kind === "back" ? "shadow-soft.webp" : "shadow.webp"}`}
                  alt=""
                  style={
                    {
                      ...box(x, y, w, h),
                      "--op": p.kind === "back" ? SHADOW.back : SHADOW.front,
                      transitionDuration: `${dur * 0.95}s`,
                      transitionDelay: `${(delays.current.get(p.id) ?? 0) + dur * 0.08}s`,
                      // the shadow begins a little after its pendant
                      ...(r ? { "--r0": `${Math.round(r[0] + (r[1] - r[0]) * 0.08)}px`, "--r1": `${r[1]}px` } : {}),
                    } as React.CSSProperties
                  }
                />
              </picture>
            )
          })}
        </div>

        {ORDER.map((p, i) => {
          const fl = FLOATS.get(p.id)!
          const r = ranges.get(p.id)
          const [bx, by, bw, bh] = p.box
          // a link: the collections' pieces, and the far-back ones that open Body
          const href = hrefOf(p)
          const front = !!href
          const img = (
            <picture>
              {!inPhone(p) && <source media="(max-width: 767px)" srcSet={BLANK} />}
              <img src={`${DIR}${p.src}`} alt={p.kind === "front" ? (p.name ?? "") : ""} draggable={false} />
            </picture>
          )
          return (
            <div
              key={p.id}
              data-tr={p.id}
              className={`tr-p${front ? " tr-front" : ""}${inPhone(p) ? "" : " tr-nophone"}${isOff(p) ? " tr-off" : ""}${risen.has(p.id) ? " tr-up" : ""}${hover === p.id ? " tr-on" : ""}`}
              style={
                {
                  ...box(bx, by, bw, bh),
                  zIndex: 10 + i,
                  clipPath: `polygon(${p.clip.map(([a, b]) => `${a}% ${b}%`).join(",")})`,
                  pointerEvents: front ? undefined : "none",
                  ...(front ? { "--asc": liftOf(p) } : {}),
                  ...flightOf(p, i),
                } as React.CSSProperties
              }
            >
              <div
                className="tr-rise"
                style={
                  {
                    left: pc(p.x - bx, bw),
                    top: pc(p.y - by, bh),
                    width: pc(p.w, bw),
                    height: pc(p.h, bh),
                    "--rise": `${(p.rise * 100).toFixed(2)}%`,
                    transform: `translateY(${(p.rise * 100).toFixed(2)}%)`,
                    transitionDuration: `${p.kind === "back" ? RISE.back : RISE.front}s`,
                    transitionDelay: `${delays.current.get(p.id) ?? 0}s`,
                    transitionTimingFunction: RISE.ease,
                    ...(r ? { "--r0": `${r[0]}px`, "--r1": `${r[1]}px` } : {}),
                  } as React.CSSProperties
                }
              >
                <div className="tr-float" style={{ animationDuration: `${fl.dur}s`, animationDelay: `${fl.delay}s` }}>
                  <div className="tr-lift">
                    <div className="tr-bob">
                    {front ? (
                      <Link
                        href={href!}
                        prefetch={false}
                        aria-label={p.name ?? "Body"}
                        onPointerEnter={enter(p.id)}
                        onPointerLeave={leave}
                        // by the keyboard only: a tap focuses the link too, and
                        // would show the name before the click asks for it
                        onFocus={(e) => {
                          if (e.currentTarget.matches(":focus-visible")) setHover(p.id)
                        }}
                        onBlur={() => setHover(null)}
                        onClick={(e) => {
                          // a touch screen: the first tap shows the name
                          if (touchRef.current && hover !== p.id) {
                            e.preventDefault()
                            setHover(p.id)
                            return
                          }
                          // a new tab or window stays the browser's own
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
                          e.preventDefault()
                          if (!go) fly(p, href!)
                        }}
                      >
                        {img}
                      </Link>
                    ) : (
                      img
                    )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        <div className="tr-labels" style={{ zIndex: 60 }}>
          {S.pendants
            .filter((p) => p.kind === "front" && p.name)
            .map((p) => (
              // the wrapper goes up with its piece at the lift-off; the name in it keeps its own movement
              <div
                key={p.id}
                className="tr-lw"
                style={{ left: pc(p.x + p.w / 2, S.w), top: pc(p.y - p.h * 0.03, S.h), "--asc": liftOf(p) } as React.CSSProperties}
              >
                <div
                  className={`tr-label${inPhone(p) ? "" : " tr-nophone"}${hover === p.id ? " tr-on" : ""}`}
                  style={{ left: 0, top: 0 }}
                  aria-hidden="true"
                >
                  {p.name}
                </div>
              </div>
            ))}
        </div>
        {/* On a phone the name stands in one place, under the pendants and
            centred: over the pendant, a long name by the screen's edge was cut. */}
        <div className="tr-labels-phone" aria-hidden="true" style={{ left: pc(P.x + P.w / 2, S.w), top: pc(PHONE_LABEL_Y, S.h) }}>
        {S.pendants
          .filter((p) => p.kind === "front" && p.name && inPhone(p))
          .map((p) => (
            <div key={p.id} className={`tr-label${hover === p.id ? " tr-on" : ""}`}>
              {p.name}
            </div>
          ))}
        </div>
      </div>
      <div className="tr-edge t" />
      <div className="tr-edge b" />
      </div>
      {/* the room the picture is held over while the pendants come up */}
      <div className="tr-pin" aria-hidden="true" />
    </section>
  )
}

/* ------------------------------------------------------------------ the dots
 * Trains of gold dots along the author's lines on the far wall, after the
 * trunk's motes (`public/pandov-grain.js`): all at one base speed, a fixed gap
 * apart, the head brightest and each dot behind it fainter; they come out of
 * the wall at one end of their line and go back into it at the other. Here
 * a train goes either way along its line, the dots are a darker gold and
 * softer, and there are fewer of them. The lines are in the render's pixels;
 * the canvas lies over the far wall's lines and moves with the wall.
 */
const DOTS = {
  trains: 22, trainsPhone: 9,
  // 18 screen px a second (10 until the author found them too slow)
  speed: 18, gap: 6, ends: 16, motes: [8, 16], tail: 1.4,
  // blurred like the wall (the canvas's CSS blur) and faint (2026-11-29, the
  // author's second brief: they were too sharp and too bright)
  // then (the third brief) smaller and brighter, still soft; then a little
  // more blur (1.2px for 0.7), with their strength raised to keep them seen
  r: [0.55, 1.05], rPhone: [0.45, 0.85],
  // drawn as lines since (the author's asking: lines, not dots): their width
  // then thinner and darker (the author's asking: 1.2px and a light gold, too strong)
  line: 0.8, linePhone: 0.6,
  a: [0.5, 0.8],
  color: "rgb(184,148,80)",
  hover: 5, reach: 46, ease: 420,
  burst: 3.2, burstTrains: 26, burstTrainsPhone: 12, waves: 2,
}
/**
 * Scrolling down wakes the wall (2026-11-29, the author's asking): every
 * `per` px of scroll down starts 2 or 3 more trains on the lines in view, up
 * to `cap` more at once (`capPhone` on a phone, `capCalm` where the browser
 * cannot tie animations to the scroll: the iPhone 8). Once the scroll has
 * been still `quietMs` the added trains fade out and the wall is as calm as
 * before. (Until the waiting below, the running trains also hurried ×2 while
 * the page moved; now the page's moving is when they calm.)
 */
const SCROLL_DOTS = { per: 90, cap: 15, capPhone: 6, capCalm: 4, quietMs: 1500 }
/**
 * Waiting calls (the author's asking, the same afternoon, to invite the
 * scroll): when the page has not been scrolled for `afterMs` (and from the
 * page's opening), every train begins to speed up, smoothly, and is at
 * `fast` × its pace by `fullMs` of waiting (4s → 8.5s: the author's 4s
 * start, the same 4.5s to gather as the first numbers, 2.5s → 7s);
 * a scroll brings them back to their pace, slowing over `downMs`, gently,
 * never at once. Only while there is still something to
 * scroll to here: not once the pendants are all up (the pin's end).
 */
const WAITING = { afterMs: 4000, fullMs: 8500, fast: 3, downMs: 1100 }
/**
 * Set off by the mouse (2026-11-30, the author's asking: the wall moving by
 * itself read as too much movement, a little chaotic). On a computer with a
 * mouse no train runs by itself and the scroll wakes none: a line comes alive
 * where the pointer crosses it (within `near` screen px), a train coming out of
 * that very point (its tail emerging after its head) and running down the line
 * at `pace` × the base speed; once a line has sent one it waits `coolMs`, holds
 * `perLine` at most, and the wall `cap` at most. A click on the ground still
 * sends its wave. On a phone (no hover) the trains run by themselves as before.
 * The pointer is measured against the lines in view once a frame, only when it
 * has moved (about 3,500 points in all, a fraction of a millisecond).
 */
const HOVER_DOTS = { near: 10, coolMs: 900, perLine: 2, cap: 12, pace: 1.6 }

/**
 * SPARKS (2026-11-29, the author's places, "locuri scantei"): small embers
 * rising straight up from the foot of each of the author's lines to its top
 * (a sway was tried and turned down), fading out on the way; each place lets one go every `every` s from
 * the page's opening, and a click on the ground sends `click` from every place
 * at once. How near a place is (`depth`, the line's thickness) sets its spark's
 * size, light, speed and blur: far ones small, slow, faint and soft; near ones
 * larger, quicker and sharp. The place by Emperor (`wait`) is quiet until the
 * page has been left `waitMs` without a scroll, then lets go `waitBurst`,
 * again every `waitAgainMs` while the wait lasts. One canvas over the ground,
 * under the pendants; a spark is a few soft discs (its glow, and a short
 * trail), so blur costs nothing.
 */
/*
 * 2026-11-30 (the author's asking): every place lets go a little group, 3 to
 * 5 sparks (`group`) a moment apart (`groupGapS`), a few px apart across
 * (`jitter`), and less often (`every`, 1.8–4.5s until then); each leaves at
 * full strength (`light` 1, no fade-in) and fades from the moment it leaves,
 * gradually (`fadePow`), gone after `reach` of its line (it used to climb the
 * whole line, fading only over its last 40%). A click, and the wait by
 * Emperor, send one group from a place.
 *
 * Perspective (2026-11-30, later the same night, the author's asking: the
 * sparks on the far wall came close to the near ones in size and strength):
 * every group is the same group seen nearer or farther. Its count (3–5), its
 * timing and its length of life (`lifeS`, within its own line; it was `reach`,
 * 0.6 of the line, which gave the far ones' short lines a life half as long)
 * are the same everywhere; what changes with depth is one scale, the speed's
 * (far 1/3 of near): how far apart the sparks are up and across (`jitter` ×
 * it), their size (`size`), their glow, a share of their own size (`glow`, so
 * a far one is never made big by its softness), and their strength (`light`).
 */
const SPARKS = {
  every: [4, 8], group: [3, 5], groupGapS: [0.09, 0.22], jitter: 9, lifeS: [3.2, 4.2], fadePow: 1.5,
  speed: [120, 360],        // render px a second, far → near
  // the core's radius in render px, far → near, growing with depth to the
  // power `sizeCurve` (the author's asking: by depth, the far ones as small as
  // the wall's falling dots, about 0.7px on a 1440 screen; the first version
  // was nearly one size, its glow making the far ones as big as the near)
  // (then, for depth, the far ones smaller: 1.1, was 1.7)
  size: [1.1, 5.4], sizeCurve: 1.6,
  // the glow past the core, as a share of the core's radius, far → near: a far
  // one softer but small (it was a fixed 1.3 → 0.6 screen px, which made a far
  // one's halo as big as a near one's)
  // (then, later the same night, the author's asking: the far ones blurred,
  // their strength raised to stay seen through it: glow 1.4 → 3, light 0.45 →
  // 0.75; and a softer fall from the middle out, `soft`, so a far one reads
  // as out of focus rather than as a dot with a halo)
  glow: [3, 0.5],
  light: [0.75, 1],         // its strength as it leaves, far → near
  soft: [1, 0],             // how out of focus, far → near
  trail: 3, trailGapS: 0.05,
  color: "255,214,140",
  waitMs: 6000, waitAgainMs: 5000,
}

function runDots(root: HTMLElement, cv: HTMLCanvasElement, sp: HTMLCanvasElement) {
  const ctx = cv.getContext("2d")
  if (!ctx) return
  const phone = () => window.innerWidth < 768
  const rnd = (a: number, b: number) => a + Math.random() * (b - a)
  // a computer with a mouse: the lines wait for the pointer (`HOVER_DOTS`)
  const fine = matchMedia("(hover: hover) and (pointer: fine)")
  const byHover = () => !phone() && fine.matches

  type Line = { xs: number[]; ys: number[]; d: number[]; L: number; on: number; x0: number; x1: number; y0: number; y1: number; sent: number; hov: number }
  const LINES: Line[] = S.trails.map((p) => {
    const xs: number[] = [], ys: number[] = [], d = [0]
    for (let i = 0; i < p.length; i += 2) {
      xs.push(p[i])
      ys.push(p[i + 1])
    }
    for (let i = 1; i < xs.length; i++) d.push(d[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]))
    return { xs, ys, d, L: d[d.length - 1], on: 0, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), sent: 0, hov: 0 }
  })
  const pointAt = (ln: Line, t: number): [number, number] => {
    const d = ln.d
    let lo = 0, hi = d.length - 1
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1
      if (d[m] <= t) lo = m
      else hi = m
    }
    const u = (t - d[lo]) / (d[hi] - d[lo] || 1)
    return [ln.xs[lo] + (ln.xs[hi] - ln.xs[lo]) * u, ln.ys[lo] + (ln.ys[hi] - ln.ys[lo]) * u]
  }

  // the canvas's px per render px, across and down (down is less while the
  // wall is squeezed); along a line, the across scale is used
  let W = 0, H = 0, s = 1, sy = 1
  let seen: Line[] = LINES // the lines that show in the opening at present
  const size = () => {
    const r = cv.getBoundingClientRect()
    if (!r.width) return
    W = r.width
    H = r.height
    s = W / S.w
    sy = H / S.trailsBox[3]
    cv.width = Math.round(W)
    cv.height = Math.round(H)
    look()
  }
  // Which lines show: those crossing what is on the screen of the opening
  // (on a phone only the window's width), looked at again as the page scrolls.
  const look = () => {
    const c = cv.getBoundingClientRect(), h = root.getBoundingClientRect()
    if (!c.width) return
    const ax = (h.left - c.left) / s, bx = (h.right - c.left) / s
    const ay = (Math.max(h.top, 0) - c.top) / sy, by = (Math.min(h.bottom, window.innerHeight) - c.top) / sy
    const v = LINES.filter((l) => l.x1 > ax && l.x0 < bx && l.y1 > ay && l.y0 < by)
    seen = v.length ? v : LINES
  }

  /** `from`: a train set off by the pointer is drawn only past the point it came out of. */
  type Train = { ln: Line; n: number; r: number; a: number; ph: number; v: number; base: number; t: number; dir: number; fade: number; done?: boolean; from?: number }
  const pick = () => {
    const free = seen.filter((l) => l.on < (l.L > 700 ? 2 : 1))
    const pool = free.length ? free : seen
    let sum = 0
    for (const l of pool) sum += l.L
    let r = Math.random() * sum
    for (const l of pool) {
      r -= l.L
      if (r <= 0) return l
    }
    return pool[pool.length - 1]
  }
  const make = (first: boolean, base = 1): Train => {
    const ln = pick()
    ln.on++
    const rr = phone() ? DOTS.rPhone : DOTS.r
    return {
      ln,
      n: DOTS.motes[0] + Math.floor(Math.random() * (DOTS.motes[1] - DOTS.motes[0] + 1)),
      r: rnd(rr[0], rr[1]),
      a: rnd(DOTS.a[0], DOTS.a[1]),
      ph: rnd(0, 6.28),
      v: base,
      base,
      // the head anywhere along the line on the first frame; later out of its end
      t: first ? rnd(0, ln.L) : rnd(-20, 0) / Math.max(s, 0.01),
      // every train goes down its line, towards the ground (the author's
      // asking with the squeeze: the wall's whole flow says "down")
      dir: ln.ys[ln.ys.length - 1] >= ln.ys[0] ? 1 : -1,
      fade: first ? 1 : 0,
    }
  }
  const trains: Train[] = []
  const waves: { trains: Train[]; dying: boolean }[] = []
  // set off by the pointer (a computer with a mouse)
  const hovs: Train[] = []
  const fill = () => {
    const want = phone() ? DOTS.trainsPhone : byHover() ? 0 : DOTS.trains
    while (trains.length < want) trains.push(make(true))
    while (trains.length > want) trains.pop()!.ln.on--
  }

  let px = -1e9, py = -1e9, moved = false
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return
    const r = cv.getBoundingClientRect()
    px = e.clientX - r.left
    py = e.clientY - r.top
    moved = true
  }
  // The pointer over a line in view: a train comes out of the nearest point on it.
  const touchLines = (now: number) => {
    if (px < -1e8 || hovs.length >= HOVER_DOTS.cap) return
    const n = HOVER_DOTS.near, n2 = n * n
    for (const ln of seen) {
      if (now - ln.sent < HOVER_DOTS.coolMs || ln.hov >= HOVER_DOTS.perLine) continue
      if (px < ln.x0 * s - n || px > ln.x1 * s + n || py < ln.y0 * sy - n || py > ln.y1 * sy + n) continue
      let best = n2, at = -1
      for (let i = 1; i < ln.xs.length; i++) {
        const ax = ln.xs[i - 1] * s, ay = ln.ys[i - 1] * sy
        const bx = ln.xs[i] * s - ax, by = ln.ys[i] * sy - ay
        const q = bx * bx + by * by
        const u = q ? Math.max(0, Math.min(1, ((px - ax) * bx + (py - ay) * by) / q)) : 0
        const dx = ax + bx * u - px, dy = ay + by * u - py
        const dd = dx * dx + dy * dy
        if (dd < best) {
          best = dd
          at = ln.d[i - 1] + (ln.d[i] - ln.d[i - 1]) * u
        }
      }
      if (at < 0) continue
      const rr = DOTS.r
      const dir = ln.ys[ln.ys.length - 1] >= ln.ys[0] ? 1 : -1
      const t0 = dir > 0 ? at : ln.L - at
      ln.on++
      ln.hov++
      ln.sent = now
      hovs.push({
        ln,
        n: DOTS.motes[0] + Math.floor(Math.random() * (DOTS.motes[1] - DOTS.motes[0] + 1)),
        r: rnd(rr[0], rr[1]),
        a: rnd(DOTS.a[0], DOTS.a[1]),
        ph: rnd(0, 6.28),
        v: HOVER_DOTS.pace,
        base: HOVER_DOTS.pace,
        t: t0,
        dir,
        fade: 1,
        from: t0,
      })
      if (hovs.length >= HOVER_DOTS.cap) return
    }
  }
  const onLeave = () => {
    px = py = -1e9
  }
  // scrolling down: more trains (`SCROLL_DOTS`); waiting: quicker (`WAITING`)
  const extra: Train[] = []
  const calm = !hasScrollTimeline()
  let lastY = window.scrollY, acc = 0, movedAt = performance.now(), pace = 1
  const onScroll = () => {
    const y = window.scrollY, d = y - lastY
    lastY = y
    movedAt = performance.now()
    // with a mouse the scroll wakes nothing: the pointer does
    if (!running || d <= 0 || byHover()) return
    acc += d
    const cap = calm ? SCROLL_DOTS.capCalm : phone() ? SCROLL_DOTS.capPhone : SCROLL_DOTS.cap
    while (acc >= SCROLL_DOTS.per) {
      acc -= SCROLL_DOTS.per
      const n = Math.random() < 0.5 ? 2 : 3
      for (let i = 0; i < n && extra.length < cap; i++) {
        // somewhere along a line in view, coming up out of nothing
        const T = make(true)
        T.fade = 0
        extra.push(T)
      }
    }
  }
  // a click on the ground (not on a pendant): a wave of quicker trains
  const onClick = (e: MouseEvent) => {
    if ((e.target as Element).closest("a")) return
    const live = waves.filter((w) => !w.dying)
    if (live.length >= DOTS.waves) live[0].dying = true
    const n = phone() ? DOTS.burstTrainsPhone : DOTS.burstTrains
    const ts: Train[] = []
    for (let i = 0; i < n; i++) {
      const T = make(false, DOTS.burst)
      T.fade = 1
      ts.push(T)
    }
    waves.push({ trains: ts, dying: false })
    // and every place lets a group go at once
    for (const p of S.sparks) if (inView(p)) emitGroup(p)
  }

  // --- the sparks ---------------------------------------------------------
  const sctx = sp.getContext("2d")
  const farImg = root.querySelector<HTMLImageElement>(".tr-far-img")
  const lerp = (a: number[], d: number) => a[0] + (a[1] - a[0]) * d
  type Ember = { p: Spark; x: number; born: number; speed: number; life: number; ph: number; f: number; amp: number }
  const sizeAt = (d: number) => SPARKS.size[0] + (SPARKS.size[1] - SPARKS.size[0]) * Math.pow(d, SPARKS.sizeCurve)
  const embers: Ember[] = []
  const places = S.sparks
  const nextAt = places.map(() => performance.now() + rnd(0.3, 1.2) * 1000 * (1 + Math.random()))
  let waitSent = 0
  const emit = (p: Spark, delayS = 0, dx = 0) => {
    const speed = lerp(SPARKS.speed, p.depth) * rnd(0.85, 1.15)
    embers.push({
      p, x: p.x + dx, born: performance.now() + delayS * 1000, speed,
      // it slows a little as it climbs (by an eighth of its pace), and is gone
      // after `reach` of its line
      // as long a life near or far (a far one covers less ground in it), never past its line's top
      life: Math.min(rnd(SPARKS.lifeS[0], SPARKS.lifeS[1]), (p.y0 - p.y1) / (speed * 0.875)),
      // straight up (the author's asking: no sway)
      ph: rnd(0, 6.28), f: 0, amp: 0,
    })
  }
  /** A group from one place: 3 to 5, a moment apart, a little apart across. */
  const emitGroup = (p: Spark, delayS = 0) => {
    const n = SPARKS.group[0] + Math.floor(Math.random() * (SPARKS.group[1] - SPARKS.group[0] + 1))
    let t = delayS
    for (let k = 0; k < n; k++) {
      // apart across by the same scale as everything else at that depth
      const j = SPARKS.jitter * (lerp(SPARKS.speed, p.depth) / SPARKS.speed[1])
      emit(p, t, k ? rnd(-j, j) : 0)
      t += rnd(SPARKS.groupGapS[0], SPARKS.groupGapS[1])
    }
  }
  const inView = (p: Spark) => !phone() || (p.x > S.phone.x && p.x < S.phone.x + S.phone.w)
  let SW = 0, SH = 0
  const sizeSparks = () => {
    const r = sp.getBoundingClientRect()
    if (!r.width) return
    SW = r.width
    SH = r.height
    sp.width = Math.round(SW)
    sp.height = Math.round(SH)
  }
  const drawSparks = (now: number) => {
    if (!sctx) return
    if (!SW) sizeSparks()
    if (!SW) return
    // each place in its time; the one by Emperor only after a long wait
    const waited = now - movedAt
    places.forEach((p, i) => {
      if (!inView(p)) return
      if (p.wait) {
        if (waited > SPARKS.waitMs && now > waitSent) {
          emitGroup(p)
          waitSent = now + SPARKS.waitAgainMs
        }
        return
      }
      if (now >= nextAt[i]) {
        emitGroup(p)
        nextAt[i] = now + rnd(SPARKS.every[0], SPARKS.every[1]) * 1000
      }
    })
    sctx.clearRect(0, 0, SW, SH)
    if (!embers.length) return
    const kx = SW / S.w, ky = SH / S.h
    // the far wall is squeezed and drifts: its places are laid through it
    const sr = sp.getBoundingClientRect()
    const fr = farImg ? farImg.getBoundingClientRect() : null
    const wy = (y: number) => (fr ? fr.top - sr.top + (y / S.h) * fr.height : y * ky)
    sctx.globalCompositeOperation = "lighter"
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i]
      const a0 = (now - e.born) / 1000
      if (a0 < 0) continue
      if (a0 > e.life + SPARKS.trail * SPARKS.trailGapS) {
        embers.splice(i, 1)
        continue
      }
      const d = e.p.depth
      const r = sizeAt(d) * kx
      const glow = lerp(SPARKS.glow, d)
      const soft = lerp(SPARKS.soft, d)
      const light = lerp(SPARKS.light, d)
      for (let k = 0; k <= SPARKS.trail; k++) {
        const a = a0 - k * SPARKS.trailGapS
        if (a < 0 || a > e.life) continue
        const u = a / e.life
        const yImg = e.p.y0 - e.speed * a * (1 - 0.125 * u)
        const xImg = e.x
        // at full strength as it leaves, fading from there on, gradually, flickering a little
        const al = light * Math.pow(1 - u, SPARKS.fadePow) * (0.9 + 0.1 * Math.sin(a * 23 + e.ph)) * (1 - k * 0.28)
        if (al < 0.01) continue
        const X = xImg * kx, Y = e.p.wall ? wy(yImg) : yImg * ky
        const rk = r * (1 - k * 0.18), R = rk * (1 + glow)
        const g = sctx.createRadialGradient(X, Y, 0, X, Y, R)
        // a sharp one: a bright core and its halo; an out-of-focus one: a
        // smooth fall from the middle out, like a blurred point of light
        const c = Math.min(0.95, rk / R)
        g.addColorStop(0, `rgba(${SPARKS.color},${al.toFixed(3)})`)
        g.addColorStop(c, `rgba(${SPARKS.color},${(al * (0.55 + 0.25 * soft)).toFixed(3)})`)
        g.addColorStop(c + (1 - c) * 0.45, `rgba(${SPARKS.color},${(al * (0.18 + 0.17 * soft)).toFixed(3)})`)
        g.addColorStop(1, `rgba(${SPARKS.color},0)`)
        sctx.fillStyle = g
        sctx.beginPath()
        sctx.arc(X, Y, R, 0, 6.2832)
        sctx.fill()
      }
    }
    sctx.globalCompositeOperation = "source-over"
  }

  const STEPS = 12, AMAX = 1
  const bins: number[][] = Array.from({ length: STEPS }, () => [])
  let raf = 0, last = 0, frame = 0, visible = true, running = false
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(64, now - (last || now))
    last = now
    if (!W) size()
    if (!W) return
    if (frame++ % 40 === 0) look()
    ctx.clearRect(0, 0, W, H)
    const gap = DOTS.gap / s, ends = DOTS.ends / s
    const step = (DOTS.speed * dt) / 1000 / s
    const k = Math.min(1, dt / DOTS.ease)
    // waiting: the pace gathers to `fast`; scrolled, it eases back to 1
    const pinEnd = parseFloat(root.style.getPropertyValue("--pin1")) || Infinity
    const w = Math.max(0, Math.min(1, (now - movedAt - WAITING.afterMs) / (WAITING.fullMs - WAITING.afterMs)))
    const ramp = w * w * (3 - 2 * w)
    const aim = window.scrollY < pinEnd - 0.2 * window.innerHeight ? 1 + (WAITING.fast - 1) * ramp : 1
    // gathering follows the wait closely; slowing down is gentle
    pace += (aim - pace) * Math.min(1, dt / (aim > pace ? 200 : WAITING.downMs))
    const boost = waves.some((w) => !w.dying) ? DOTS.burst : pace
    const reach2 = DOTS.reach * DOTS.reach
    const run = (T: Train, regular: boolean, dying: boolean) => {
      const L = T.ln.L
      const at = (i: number) => {
        const t = T.t - i * gap
        return T.dir > 0 ? t : L - t
      }
      let near = false
      // (with a mouse the pointer sets trains off rather than hurrying them)
      if (px > -1e8 && !byHover())
        for (let i = 0; i < T.n && !near; i += 3) {
          const t = T.t - i * gap
          if (t <= 0 || t >= L) continue
          const [x, y] = pointAt(T.ln, at(i))
          const dx = x * s - px, dy = y * sy - py
          near = dx * dx + dy * dy < reach2
        }
      const base = regular ? boost : T.base
      T.v += ((near ? Math.max(DOTS.hover, base) : base) - T.v) * k
      T.t += step * T.v
      if (dying) {
        T.fade -= dt / 700
        if (T.fade <= 0) {
          T.done = true
          return
        }
      } else T.fade = Math.min(1, T.fade + dt / 1400)
      if (T.t - (T.n - 1) * gap > L) {
        T.done = true
        return
      }
      const tw = 0.82 + 0.18 * Math.sin(now / 1500 + T.ph)
      // a gold line along the path (the author's asking: lines, not dots, so
      // what moves through the ground reads apart from the sparks): from the
      // head back to the tail in short pieces, each as strong as the dots
      // there were, the head brightest, the tail fading to nothing
      const half = gap / 2, pieces = (T.n - 1) * 2
      let px0 = 0, py0 = 0, has = false
      for (let j = 0; j <= pieces; j++) {
        const t = T.t - j * half
        // a train set off by the pointer is not drawn behind where it came out
        if (t <= 0 || t >= L || (T.from !== undefined && t < T.from)) {
          has = false
          continue
        }
        const [x, y] = pointAt(T.ln, T.dir > 0 ? t : L - t)
        const X = x * s, Y = y * sy
        if (has) {
          // ...and comes out of that point softly, as at a line's end
          const e = Math.min(1, t / ends, (L - t) / ends, T.from !== undefined ? 0.2 + (t - T.from) / ends : 1)
          const tail = Math.pow(1 - j / (pieces + 1), DOTS.tail)
          const al = T.a * tw * T.fade * e * e * tail
          if (al >= 0.012 && !(X < -4 || Y < -4 || X > W + 4 || Y > H + 4))
            bins[Math.min(STEPS - 1, Math.floor((al / AMAX) * STEPS))].push(px0, py0, X, Y)
        }
        px0 = X
        py0 = Y
        has = true
      }
    }
    for (let i = 0; i < trains.length; i++) {
      const T = trains[i]
      run(T, true, false)
      if (T.done) {
        T.ln.on--
        trains[i] = make(false)
      }
    }
    if (moved) {
      moved = false
      if (byHover()) touchLines(now)
    }
    for (let i = hovs.length - 1; i >= 0; i--) {
      const T = hovs[i]
      run(T, false, false)
      if (T.done) {
        T.ln.on--
        T.ln.hov--
        hovs.splice(i, 1)
      }
    }
    const quiet = now - movedAt > SCROLL_DOTS.quietMs
    for (let i = extra.length - 1; i >= 0; i--) {
      const T = extra[i]
      run(T, true, quiet)
      if (T.done) {
        T.ln.on--
        extra.splice(i, 1)
      }
    }
    for (let w = waves.length - 1; w >= 0; w--) {
      let left = 0
      for (const T of waves[w].trains)
        if (!T.done) {
          run(T, false, waves[w].dying)
          if (T.done) T.ln.on--
          else left++
        }
      if (!left) waves.splice(w, 1)
    }
    ctx.strokeStyle = DOTS.color
    ctx.lineWidth = phone() ? DOTS.linePhone : DOTS.line
    ctx.lineCap = "round"
    for (let b = 0; b < STEPS; b++) {
      const B = bins[b]
      if (!B.length) continue
      ctx.globalAlpha = ((b + 0.5) / STEPS) * AMAX
      ctx.beginPath()
      for (let i = 0; i < B.length; i += 4) {
        ctx.moveTo(B[i], B[i + 1])
        ctx.lineTo(B[i + 2], B[i + 3])
      }
      ctx.stroke()
      B.length = 0
    }
    ctx.globalAlpha = 1
    drawSparks(now)
  }
  // asleep while the opening is off the screen or the tab is hidden
  const wake = () => {
    const on = visible && !document.hidden
    if (on && !running) {
      running = true
      last = 0
      raf = requestAnimationFrame(tick)
    } else if (!on && running) {
      running = false
      cancelAnimationFrame(raf)
    }
  }
  const io = new IntersectionObserver((es) => {
    visible = es[0].isIntersecting
    wake()
  })
  io.observe(root)
  const ro = new ResizeObserver(() => {
    size()
    sizeSparks()
    fill()
  })
  ro.observe(cv)
  ro.observe(sp)
  root.addEventListener("pointermove", onMove, { passive: true })
  root.addEventListener("pointerleave", onLeave, { passive: true })
  root.addEventListener("click", onClick)
  window.addEventListener("scroll", onScroll, { passive: true })
  document.addEventListener("visibilitychange", wake)
  size()
  fill()
  wake()
  // for looking at it from the console, as `window.__pfxGrain` is for the trunk's motes
  const handle = { pace: () => pace, trains: () => trains.length + extra.length }
  ;(window as unknown as { __terraDots?: typeof handle }).__terraDots = handle
  return () => {
    delete (window as unknown as { __terraDots?: typeof handle }).__terraDots
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
    root.removeEventListener("pointermove", onMove)
    root.removeEventListener("pointerleave", onLeave)
    root.removeEventListener("click", onClick)
    window.removeEventListener("scroll", onScroll)
    document.removeEventListener("visibilitychange", wake)
  }
}

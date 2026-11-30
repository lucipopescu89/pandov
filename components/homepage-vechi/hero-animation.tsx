"use client"

/**
 * FROZEN COPY (2026-11-29). Part of the homepage with the doors (the handles,
 * Presence, For Mind coming up), kept whole, top to foot, at /homepage-vechi
 * (`app/homepage-vechi/page.tsx`) when "the ground" (`components/terra-hero.tsx`)
 * became the homepage's opening. The author's asking: keep the old homepage,
 * its Making animations included, because the live homepage's sections are
 * going to change. Copied from `components/hero-animation.tsx` as it stood that day; its imports point to the other copies
 * in this folder. For the live homepage, edit the file in `components/` or
 * `lib/`, never this one.
 */

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { RadiantRings } from "./radiant-rings"
import { MIND_IN_VH } from "./categories-section"
import {
  COMPUTER_POINTER,
  HERO_MENU_EVENT,
  NUDGE_PX,
  TO_TOP_EVENT,
  finish,
  heroDoors,
  heroSteps,
  heroUp,
  hurry,
  rewind,
  stepsDevice,
} from "./played-beat"
import { hasScrollTimeline } from "@/lib/scroll-timeline"

/**
 * Whether the page may be held at the doors while they open, and moved by the
 * hero on the way back up.
 *
 * On a computer again since 2026-11-23 (the author's asking: the handles' and
 * the doors' unfolding in steps with the scroll, so it feels in the reader's
 * hand, as it was until the evening before, "but only for desktop"). The page
 * comes to rest where the doors fill the screen, and each turn of the wheel
 * there turns the handles and opens the doors a step further (`OPEN_WHEEL_PX`;
 * see `holdScroll`); past them it scrolls as ever, as on 2026-11-22.
 *
 * Never on a phone or a tablet (`HOLD_DEVICE`): from 2026-11-22 to the next day
 * no screen held it (visitors had said the pages did not flow on their phones).
 * Since the evening of 2026-11-23 a phone has its own opening, in steps, with
 * the page not scrolling at all while it plays (see `stepsDevice` and the
 * steps' effect in `HeroAnimation`); a computer whose browser cannot be held
 * keeps the page scrolling by itself and the doors opening at their own pace.
 * A computer is told by its pointer: a mouse or a trackpad, which can hover,
 * rather than a finger. Safari before 26 is never held either, as before
 * (`hasScrollTimeline`). Set HOLD_AT_DOORS to false to hold it nowhere again.
 */
const HOLD_AT_DOORS = true
/** A computer: a pointer that hovers and points finely (the gold ring's test, pandov-fx.js). */
const HOLD_DEVICE = COMPUTER_POINTER
const holds = () =>
  HOLD_AT_DOORS &&
  hasScrollTimeline() &&
  typeof window !== "undefined" &&
  window.matchMedia(HOLD_DEVICE).matches &&
  !window.matchMedia(PHONE_MEDIA).matches

/**
 * The door animation, the author's render of 2026-09-29: 38 frames of motion
 * and an empty one to end on. They are made from the render with
 * `scripts/hero-doors.mjs`, which lays them over #202020 so they meet the
 * header band seamlessly and says why each is encoded as it is: the first, the
 * one seen standing still, as JPEG at the old frames' quality, the rest as
 * AVIF.
 *
 * The render has twice the old twenty frames, but it spends most of the extra
 * on the handles turning before the doors move (0 → 18). The doors' opening
 * (19 → 38) has five more frames than it had, and its last steps, where the
 * doors leave the picture, are about as far apart as they were.
 */
const FRAME_COUNT = 39
const FRAME_URLS = Array.from(
  { length: FRAME_COUNT },
  (_, i) => `/frames/doors/door-${String(i).padStart(2, "0")}.${i === 0 ? "jpg" : "avif"}`,
)

/**
 * The phone's frames (2026-11-12, the author's report from an iPhone 8: the
 * doors often stood still while the page was held, then the page jumped far
 * down; or it scrolled up under a finger scrolling down). A portrait phone
 * shows only the middle quarter of a frame, but it had to fetch and decode
 * all of it: 38 AVIFs of 2667 × 1500, which an iPhone 8 decodes in software,
 * the page's script busy for seconds while they were cut to bitmaps. A busy
 * page cannot hold a touch, so the browser scrolled natively and the fence
 * put the page back up.
 *
 * So a screen no wider than 3:5 takes `public/frames/doors-phone/`: the middle
 * 900px of each frame, at 780 × 1300, as JPEG (the first at 92 and 4:4:4, the
 * rest at 78), made by `scripts/hero-doors-phone.py` from the same render.
 * 1.6MB against 2.7, a third of the pixels to decode, and JPEG, which every
 * phone decodes quickly. Side by side with the AVIFs they cannot be told
 * apart, and the ground stays exactly 32. They are drawn where the middle of a
 * whole frame would be, so GAP, text 1's clip and FRAME_ASPECT hold for them
 * unchanged.
 */
const PHONE_FRAME_URLS = Array.from(
  { length: FRAME_COUNT },
  (_, i) => `/frames/doors-phone/door-${String(i).padStart(2, "0")}.jpg`,
)
/** The share of a whole frame's width a phone frame is: 900 of its 2667. */
const PHONE_CROP_SHARE = 900 / 2667
/** A screen this narrow or narrower is wholly covered by the phone's frames. */
const PHONE_MEDIA = "(max-aspect-ratio: 3/5)"

/**
 * How many pixels of decoded frames the page will hold: 64 million, 256MB.
 * Decoded, a frame is its whole size in memory whatever its file weighs, and
 * 39 of them cut to a 1440 × 900 screen come to 212MB, on a phone 152MB; on a
 * 1920 × 1080 screen 340MB, on a 2× laptop 520MB. Under the budget nothing
 * changes; past it the frames in motion are decoded smaller and enlarged as
 * they are drawn: at 0.87 of their size at 1920 × 1080, at 0.69 of the file's
 * on a 2× laptop, which a frame seen for 40ms does not show. The first frame
 * is always kept whole.
 */
const BITMAP_BUDGET_PX = 64e6
/**
 * A phone's budget: 20 million pixels, 80MB (2026-11-12). Under 64 million an
 * iPhone 8, with 2GB in all, held some 170MB of whole bitmaps. Under this one
 * the frames in motion there are kept at about 0.8 of their size and enlarged
 * as they are drawn; the first is still whole.
 */
const PHONE_BITMAP_BUDGET_PX = 20e6

/**
 * Clamp to 0..1, treating a non-finite value as 0. `scrolled / total` yields
 * NaN when the container and the viewport measure the same (a page that
 * initialises without a laid-out viewport — background tab, bfcache restore,
 * prerender). Math.max/min propagate NaN rather than clamping it, and every
 * `<` comparison against NaN is false, so an unguarded NaN falls through the
 * opacity ternaries below to their final branch and reveals overlays that
 * should still be hidden.
 */
function clamp01(v: number): number {
  return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0
}

// easeInOutCubic
function ease(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/**
 * The doors are played, not scrolled (2026-09-29, the author's asking).
 *
 * They start on the first scroll past the pin and open at their own pace,
 * DOORS_S from the first frame to the last, whatever the hand does next.
 * Scrolled back to the pin, they close the same way. For an afternoon the
 * first turn of the wheel set them going, while the section was still rising
 * into place; the author asked for them to wait for it. Then, from 2026-09-29,
 * they started as the section pinned, and a hand still turning the wheel to
 * get there found them already opening. Since 2026-10-02 the page comes to
 * rest at the pin first (`holdScroll`), and they wait for the next scroll.
 *
 * Until then the frames were tied to the scroll, and it read as stuttering:
 *   - the curve the section scrolls along starts flat, so the first frame came
 *     only after some 46 vh of scrolling, and the section only begins to be
 *     scrolled once the menu and the band under it have gone by. It took five
 *     or six turns of the wheel before anything moved;
 *   - after that a turn of the wheel is about 100px and the frames were 3 to
 *     4 vh apart, so every turn jumped three or four frames at once and then
 *     stood still until the next one.
 *
 * Nothing hurries them (2026-10-02, the author's asking): they open at the
 * same pace however much, or however fast, the page is scrolled. Until then a
 * scroll that outran them dragged them along, so they were always open by the
 * end of the 40 vh of scrolling they had after the pin (DOORS_ROOM_VH, gone
 * with it), and a quick turn of the wheel threw them open in a
 * fraction of their time. Now the page is held while they open instead (see
 * `holdScroll`), so a hand cannot carry it on to text 1's fade before they
 * have finished. Between two frames the next is faded in over the last (see
 * `paint`), so the frames read as a movement rather than as pictures.
 *
 * 1.6s for the render of 2026-09-29, about 24 frames a second. Its doors open
 * (19 → 38) in 0.8s of it, as fast as the old twenty frames opened them in
 * their 1.2s, and the handles have the 0.8s before to turn in.
 */
const DOORS_S = 1.6
/**
 * How long the page waits at the doors for frames still loading, ms, before it
 * lets the reader on without them. Measured from the scroll that asks them to
 * open. Then the opening is skipped, as a tap skips it (see `skip`): the
 * screen goes to white and lifts off For Mind, and the page scrolls on as
 * ever (2026-11-12, the author's asking: on an iPhone 8 the page was held on
 * shut doors, scroll after scroll, and then jumped far down). It was 3.5s and
 * let the page go on to Presence with the doors still shut.
 */
const DOORS_WAIT_MS = 2000

/**
 * The doors follow the scroll (2026-11-10, the author's asking: the opening
 * tied to the scroll, a little more with each turn, and closing a little with
 * each turn back up, so that it feels in the reader's hand). At the pin, with
 * the doors not yet fully open, a scroll down no longer moves the page: it
 * opens the doors by its own length, `OPEN_WHEEL_PX` of wheel for the whole
 * way (about five notches of a mouse wheel, ~0.2 each), `OPEN_TOUCH_PX` of a
 * finger's drag, `OPEN_KEY` a key press; a scroll up closes them by as much.
 * Once they are fully open, the page goes on past their place and the rest
 * plays as before (text 1 is lit by the frames, then Presence on the next
 * scroll).
 *
 * The first time they were tied to the scroll (until 2026-09-29) they
 * stuttered, because each turn of the wheel jumped three or four frames at
 * once. Now the scroll only moves where they are going (`target`); the doors
 * follow it smoothly (`STEP_LAG_S`, never faster than the whole way in
 * `STEP_FASTEST_S`, never slower than `STEP_SLOWEST_FPS`), with each frame
 * faded into the next as ever, and stop on a whole frame.
 *
 * Scrolled back up from text 1 or Presence, the doors close one step
 * (`RETURN_STEP`) once Presence is off and wait there, ajar, for the next
 * turn up or down. Only once the frames are decoded; until then, and under
 * reduced motion, the doors play as they did, at their own pace.
 */
const OPEN_WHEEL_PX = 500
const OPEN_TOUCH_PX = 380
/**
 * A finger lifted while still moving carries the doors on (2026-11-12, the
 * author's report from an iPhone 8: a swipe down left the doors stuck part
 * open). A phone is swiped, not dragged: the finger leaves the glass moving,
 * and the page was expected to go on as it does everywhere else. Until then
 * the doors stopped where the finger left them, a third or a half open after
 * a quick swipe. Now they go on by as far as the finger would have gone in
 * `FLICK_S` at its speed when it was lifted, as a page's own momentum does;
 * a finger that stopped before it was lifted leaves them where they are,
 * still in the reader's hand. Up the same way.
 */
const FLICK_S = 0.4
/** Slower than this when lifted, px/s, and nothing is carried on. */
const FLICK_MIN_SPEED = 150
const OPEN_KEY = 0.2
const STEP_LAG_S = 0.12
const STEP_FASTEST_S = 0.9
/**
 * …and never slower than this many frames a second, so their last stretch
 * does not crawl (2026-11-10, the author's asking: the long slowing at the
 * end let the frames be seen one by one). They always come to rest on a whole
 * frame, never between two, where the two would show over each other (the
 * same day, the author's report).
 */
const STEP_SLOWEST_FPS = 16
const RETURN_STEP = 0.2

/** What the scroll's hold needs of the doors, for the scroll to open them. */
type DoorsStep = {
  /** Whether they can follow the scroll now (frames decoded). */
  active: () => boolean
  /** Where they are going, 0 shut → 1 open. */
  target: () => number
  /** Move where they are going by `d`; true once that is fully open. */
  nudge: (d: number) => boolean
}

/**
 * The doors' breath, the scroll hint's second part (2026-11-10, the author's
 * asking; played from `ScrollHint`): the frames are run up to
 * `BREATH_FRAMES`, where the handles have turned and the seam has just begun
 * to open (`GAP`, from frame 7), held while the scroll hint's light runs down
 * it and run back, the doors left ajar a moment (the author's asking, the
 * same day: first to frame 8, the handles alone; then 14, "a little more";
 * then 10). Kept apart from `pos`, so the scroll's
 * hold and the top menu still find the doors shut.
 */
const BREATH_FRAMES = 10
const BREATH_UP_S = 1.4
const BREATH_HOLD_S = 0.35 // unless the caller asks for longer (the light's run)
const BREATH_DOWN_S = 1.7

/**
 * The section is a few pictures, and the scroll moves from one to the next:
 *
 *   doors shut ─(doors)→ text 1 lit, then Presence ─(scroll)→ dark ─(scroll)→ For Mind
 *
 * The doors follow the hand while the page is held (`holdScroll`), and
 * Presence comes through them with their frames. From there on the page
 * scrolls as ever: see `PRESENCE_STAY_VH` below (2026-11-22).
 *
 * For Mind's resting place is where the pin lets go, and where For Mind's row
 * stands exactly on the screen. The scroll carries both on with the page.
 *
 * Until 2026-10-02 everything from text 1's fade to For Mind in its place was
 * tied to the scroll: an eased curve of some 73 vh to Presence's line, 36
 * more to white, and 58 of For Mind's own pin. The author asked for each to
 * come on one scroll, or on any number of them, fluidly, as the doors do; and
 * from then until 2026-11-22 Presence and For Mind were beats played on their
 * own clock while the page was held, which in the end read as being stuck.
 */
/*
 * After the doors, the page scrolls as any page does (2026-11-22, the author's
 * asking: For Mind "stayed a little stuck" after Presence; passing Presence
 * should take a little more, but nothing should block). The doors are the one
 * place left where the page holds the scroll. From Presence's resting place
 * (`PRESENCE_REST_PX`, where the doors leave the page) the hero stays pinned
 * while Presence stands alone for `PRESENCE_STAY_VH` of scrolling, which is its
 * weight; it then goes into the dark over `WASH_VH`; and For Mind comes up out
 * of the dark into its place over `MIND_IN_VH` more, where the pin lets go and
 * the same scroll carries it on (`MindRow` in components/categories-section.tsx).
 * All of it is read off the scroll, so it goes at the reader's pace, the hand's
 * own momentum included, and the same on every device. Until that day For
 * Mind's coming was a beat played on its own clock while the page was held
 * (and from the same morning one moved by the scroll while held, as the doors).
 */
const PRESENCE_STAY_VH = 15
const WASH_VH = 18
/**
 * Text 1's slow drift upward across its whole life: the first half as it
 * comes up with the doors, the second as it fades out ahead of Presence. It
 * stands still while it is lit and waiting.
 */
const TEXT1_RISE_PX = 60

/**
 * Text 1 lives *behind* the doors: it is drawn over the canvas but clipped to
 * the opening between them, so it is revealed as they slide apart.
 *
 * The frames are opaque JPEGs, so nothing can be placed under them. What makes
 * the illusion work is that the opening renders as flat #202020, measured here
 * as [left, right] edges in percent of image width, frame 0 → 38.
 *
 * The right edge is NOT where the lit wood begins. Each door shows its own edge
 * face — its thickness — and that grows as it slides. On the left that face
 * catches light and is easy to find; on the right it is unlit and reads as the
 * same flat #202020 as the void behind it, so measuring brightness alone puts
 * the boundary too far right and the text spills onto the door.
 *
 * Since the doors travel symmetrically, the right edge is the mirror of the
 * left, `100 - left`, capped at the lit wood so it can never run past a surface
 * that is actually visible.
 *
 * Measured on the render of 2026-09-29, over a band above the handles (6–30%
 * of the height): the opening is the run of columns that are ground all the
 * way down that band, holding the middle of the frame. The same measure on the
 * old twenty frames gave their table back to within 0.8% wherever text 1 can
 * reach; it runs a little inside it, if anything, never past it.
 */
const GAP: [number, number][] = [
  [49.91, 50.09], [49.91, 50.09], [49.91, 50.09], [49.91, 50.09],
  [49.91, 50.09], [49.91, 50.09], [49.91, 50.09], [49.87, 50.13],
  [49.83, 50.17], [49.79, 50.21], [49.76, 50.24], [49.72, 50.28],
  [49.61, 50.39], [49.49, 50.51], [49.38, 50.62], [49.19, 50.81],
  [49.01, 50.99], [48.71, 51.29], [48.48, 51.52], [48.07, 51.93],
  [47.81, 52.19], [47.32, 52.68], [46.79, 53.21], [46.19, 53.81],
  [45.63, 54.37], [44.84, 55.16], [44.09, 55.91], [43.04, 56.96],
  [41.96, 58.04], [40.87, 59.13], [39.41, 60.59], [37.27, 62.73],
  [34.83, 65.17], [32.06, 67.94], [28.87, 71.13], [25.31, 74.69],
  [20.40, 79.60], [5.92, 94.08], [0, 100],
]

/** Source frame aspect, used to map gap percentages onto the drawn image. */
const FRAME_ASPECT = 2667 / 1500

// Text 1 comes up against the frames, so it stays locked to the doors however
// they are played. It fades with Presence's beat. Its two frames are where the
// opening is as wide as it was at the old frames 5 and 13.
const T1_FIRST_FRAME = 20      // first glimmer through the crack
const T1_FIRST_OPACITY = 0.05
const T1_FULL_FRAME = 32       // fully lit

/**
 * Since 2026-11-16 (the author's asking) text 1 is no longer behind the doors:
 * it stands where the top menu was, at the top of the screen, and comes when
 * the first scroll down sends the menu away. It goes as the doors part
 * (`T1_GONE_FROM` → `T1_GONE_AT`, while the handles finish turning), and in
 * its place Presence comes straight through the opening, out of a light
 * behind the doors, clipped to the opening as text 1 was: the field first,
 * the sculpture coming up out of the dark to its own tone, the line last. All of it follows the doors' frames, so it opens and closes in
 * the reader's hand with them. The beat of its own that Presence had (a
 * further scroll, `PRESENCE_BEAT_S`) is gone: the scroll after the doors
 * brings For Mind.
 */
/** The top menu's band on the homepage, px: its logo and its words. */
const MENU_BAND_PX = 153
/** Text 1 stands this much lower than the middle of the menu's band. */
const T1_DOWN_PX = 50
const T1_GONE_FROM = 12
const T1_GONE_AT = 21
const P_HALO = [20, 32] as const
const P_SCULPTURE = [21, 36] as const
const P_LINE = [30, 38] as const


/**
 * Presence's beat, played: seconds from the scroll that starts it.
 *
 * Text 1 goes back to black first. Then the last beat arrives in three, not
 * at once: the field out of the dark first, then the sculpture standing in
 * it, then the line under it. Each one starts while the one before is still
 * coming up and takes a little longer to finish, so what you read is
 * something opening rather than something switching on. Both delays are
 * counted from the field, which opens the moment text 1 has gone black.
 *
 * Each fade is eased in and out, so nothing starts or stops with a jolt.
 * Played backwards, scrolling up, the line goes first and text 1 comes back
 * last.
 *
 * The proportions are those of the scrolled beat the author approved, where
 * at a steady hand text 1 took about 20 vh to fade, the field 10, the
 * sculpture 16 starting 8 after it, and the line 32 starting 21 after it. The
 * line's was long only because it landed on the flat end of the eased curve,
 * and the played beat gives it about as long as the sculpture's. 2.6s in all,
 * the time the scroll is held for.
 *
 * Only the fades are staggered. The scale is shared, because the ring is drawn
 * at a fixed distance from the sculpture: letting the two grow on different
 * curves would pull the composition apart while it arrives.
 */
const TEXT1_OUT_S = 0.8
const HALO_IN_S = 0.9          // the field, first
const PRESENCE_DELAY_S = 0.3   // the sculpture trails it
const PRESENCE_IN_S = 1.2
const TEXT2_DELAY_S = 0.8      // and the line trails the sculpture
const TEXT2_IN_S = 1.0

const HALO_FROM_S = TEXT1_OUT_S
const PRESENCE_FROM_S = HALO_FROM_S + PRESENCE_DELAY_S
const TEXT2_FROM_S = HALO_FROM_S + TEXT2_DELAY_S
/** The whole beat, s: where the last of the three is fully up. */
const PRESENCE_BEAT_S = Math.max(
  HALO_FROM_S + HALO_IN_S,
  PRESENCE_FROM_S + PRESENCE_IN_S,
  TEXT2_FROM_S + TEXT2_IN_S,
)

/**
 * How long Presence takes to go off on a scroll up from inside the hero, s,
 * before the doors close by their frames (2026-10-28, the author's asking).
 * The same beat played backward, the line first and text 1 back last, only
 * faster than it comes on.
 */
const PRESENCE_OFF_S = 0.7

/** easeOutCubic: the sculpture's growth, quick to start and long to settle. */
function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

/**
 * Presence's place, px past the pin. Measured on the pinned screen, which is
 * what the section's vh are, rather than on `innerHeight`: on a phone the two
 * differ by the browser's bars.
 */
/**
 * The skip (see `skip` in HeroAnimation): the white comes up over the opening
 * in SKIP_IN_MS, stands SKIP_HOLD_MS while the page is put at For Mind, and
 * lifts off For Mind in SKIP_OUT_MS.
 */
const SKIP_IN_MS = 380
const SKIP_HOLD_MS = 80
const SKIP_OUT_MS = 650

/** Where the doors leave the page, Presence on: px past the pin. */
const PRESENCE_REST_PX = 2 + NUDGE_PX // PAST_PIN_PX + NUDGE_PX

/** The darkening, from → to, px past the pin. */
function washAt(sticky: HTMLElement | null): [number, number] {
  const vh = (sticky?.offsetHeight || window.innerHeight) / 100
  const from = PRESENCE_REST_PX + PRESENCE_STAY_VH * vh
  return [from, from + WASH_VH * vh]
}

/** For Mind's place, px past the pin, measured as Presence's is. */
/**
 * NUDGE_PX short of where For Mind stands in its place and the pin lets go
 * (the hero's way up and its skip are still measured from it, as they were
 * from For Mind's beat).
 */
function mindAt(sticky: HTMLElement | null): number {
  return washAt(sticky)[1] + (MIND_IN_VH * (sticky?.offsetHeight || window.innerHeight)) / 100 - NUDGE_PX
}

/**
 * Vertical easing at the section's two edges, in px of content travel.
 *
 * A sticky section otherwise snaps between two states: the page scrolls, then
 * it abruptly holds; at the end it abruptly resumes. The settle lets the
 * content keep moving a little into the pin, on a cubic curve, which reaches
 * zero velocity exactly there, so the eye reads a deceleration rather than a
 * stop. The lift raises it a little as it washes to white, played with the
 * wash, so it leaves already moving the way the page will carry it.
 */
const ENTRY_SETTLE_PX = 28
const EXIT_LIFT_PX = 28

/**
 * The moving layer is extended by this much above and below the viewport so it
 * can translate by up to the larger of the two distances without uncovering the
 * background. Overscanning rather than scaling keeps the frames a fixed size:
 * any scale that varies with scroll shows up as the image breathing.
 */
const OVERSCAN_PX = Math.max(ENTRY_SETTLE_PX, EXIT_LIFT_PX)

/**
 * The Presence beat, composed as one thing: the sculpture, the line that names
 * it, and the innermost ring drawn round the pair. Everything is a multiple of
 * the height the sculpture is drawn at, so the composition holds at any screen
 * size, and the pair is centred on the screen rather than lifted off it — the
 * lift only existed to balance a caption that used to be pinned near the
 * bottom of the viewport, and that caption now stands under the sculpture.
 *
 * The sculpture is drawn at 90% of the 55vh it used to be, which is what makes
 * the room for the line beneath it without pushing the ring off the screen.
 *
 * ROOM is the one spacing unit, spent twice: between the sculpture's foot and
 * the first line, and between the last line and the ring. It is the even
 * rhythm the Presence section keeps on /body/second-wind, where the caption
 * and the pendant sit centred in the innermost ring with about the same air on
 * every side.
 *
 * CAPTION is what the two lines are allowed — enough for the 20px they reach
 * on a desktop. A phone sets them at 11px and uses less, and since the pair is
 * centred by the layout rather than placed by these numbers, the ring simply
 * ends up with a little more room than it asked for.
 */
const PRESENCE_VH = 49.5
const PRESENCE_ROOM = 0.1
const PRESENCE_CAPTION = 0.16
const PRESENCE_GROUP = 1 + PRESENCE_ROOM + PRESENCE_CAPTION

/**
 * The sculpture is drawn at 90% of its place, shrunk toward its foot: the
 * author's asking on 2026-09-28. Its foot stays where it stood and its top
 * comes down, so the line under it and the ring round both keep their places,
 * and the room it gives up is left empty above it, inside the ring. The rest is
 * still measured from the whole place, PRESENCE_VH. The photograph runs from
 * edge to edge of its file, so the foot of the image is the sculpture's own.
 */
const PRESENCE_SIZE = 0.9

/**
 * That field, in thousandths of the drawn height.
 *
 * The height is derived, not chosen: the innermost ring clears the sculpture
 * and its caption by PRESENCE_ROOM at the top and at the bottom, so nothing
 * can be drawn taller without the ring opening to take it.
 *
 * The width is set by the caption's bottom corners, which is where the curve
 * comes in closest to it — not by the sculpture, which is narrow and sits
 * where the ellipse is widest. At 545 the ring still passes about 25px clear
 * of the end of "WE GIVE FORM" on a 910px screen. That runs a little rounder
 * than the Figma export's own ellipse (rx/ry 0.75 against 0.687), which is the
 * price of hanging two lines of type inside it.
 *
 * The box is what the field finishes in: exactly the outermost ring's bounds,
 * so the SVG's aspect equals the box's and one viewBox unit stays one
 * thousandth of the sculpture's height however the page is measured. Derived
 * from the radii rather than given, so drawing the ellipse in or out can't
 * leave the last ring clipped or the box out of proportion.
 */
const HALO_RX = 545
const HALO_RY = Math.round((PRESENCE_GROUP / 2 + PRESENCE_ROOM) * 1000)
/**
 * The hairline. A unit here is about half a pixel on a desktop screen, so the
 * export's own 0.5 lands at a quarter of one and the rings all but disappear
 * over this much ground. The field here is read from across a whole screen
 * rather than inside a section of one, so it is drawn heavier, denser and
 * brighter than the one on /body/second-wind — the same ornament, carrying
 * further.
 */
const HALO_STROKE = 1.15
const HALO_RINGS = 14
const HALO_PEAK = 0.38

/**
 * How far a ring travels, and how it paces that travel.
 *
 * Evenly spaced rings read as a target rather than as something spreading, so
 * the ring accelerates instead: the gap between two of them is the distance
 * one covers in the time between them, and at 1.5 that gap runs from about
 * 12px around the outline to about 65px by the time a ring leaves — roughly
 * two and a half times as wide across the stretch you can actually see it,
 * which is the whole of the effect and none of the lurch.
 *
 * Reach is up from the 1.85 the export travels because acceleration alone
 * would have made the field smaller, not bigger: the same distance covered
 * with more of the time spent near the middle leaves the rings small for
 * longer. Carrying them to 2.8 puts the half-lit ring about a fifth further
 * out than it stood before.
 */
const HALO_REACH = 2.8
const HALO_GROWTH = 1.5
const HALO_BOX_W = +((2 * HALO_RX * HALO_REACH) / 1000).toFixed(4)
const HALO_BOX_H = +((2 * HALO_RY * HALO_REACH) / 1000).toFixed(4)
const HALO_VIEW_BOX = [-HALO_RX, -HALO_RY, 2 * HALO_RX, 2 * HALO_RY]
  .map((n) => +(n * HALO_REACH).toFixed(2))
  .join(" ")

/**
 * The exit: the screen washes to white rather than handing the page on by
 * scrolling the next section up behind it. `MindRow` in
 * `components/categories-section.tsx` picks the screen up from there and
 * brings For Mind up out of the same white, so the two read as one dissolve
 * rather than as two sections meeting.
 *
 * Scrolled again since 2026-11-22 (`WASH_VH`, into the site's dark now). Until
 * 2026-09-28 it was scrolled, 25 vh held and 32 washing, about five turns
 * from the line to white, and the author asked for it to be quicker; then 12
 * held and 24 washing until 2026-10-02, when it came to be played with For
 * Mind's beat. Now 15 held and 18 darkening, about three turns of the wheel
 * on a 900px screen, and For Mind's 26 after it, about two.
 *
 * The section's real scrolling past the pin is then where the doors leave
 * the page, Presence's stay, the darkening and For Mind's coming, where the
 * pin lets go.
 */
const SCROLL_VH = PRESENCE_STAY_VH + WASH_VH + MIND_IN_VH
const SCROLL_PX = PRESENCE_REST_PX

/** Linear 0 → 1 ramp across [from, to], flat outside it. */
function ramp(v: number, from: number, to: number): number {
  if (to <= from) return v >= to ? 1 : 0
  return clamp01((v - from) / (to - from))
}

/** Gap edges at a position in the frames (0 → 19), as fractions of image width. */
function gapAt(f: number): [number, number] {
  const i = Math.min(Math.floor(f), FRAME_COUNT - 2)
  const t = clamp01(f - i)
  const [l0, r0] = GAP[i]
  const [l1, r1] = GAP[i + 1]
  return [(l0 + (l1 - l0) * t) / 100, (r0 + (r1 - r0) * t) / 100]
}

/**
 * The arrival (2026-10-02, the author's asking). The first scroll down from
 * the top of the page goes only as far as the hero, to where the doors fill
 * the screen, and comes to rest there. The doors open on the next one.
 *
 * Until then the page scrolled freely into the hero and the doors started as
 * it pinned. The menu and the band under it are 345px on a 1440 × 900 screen,
 * three or four turns of the wheel. A hand turning the wheel that many times
 * was already inside the doors' room as they began, and a trackpad's fling
 * carried it through them.
 *
 * So a scroll down that starts above the pin is taken over. The page is
 * carried there by itself, leaving at about the speed a turn of the wheel
 * scrolls at and slowing to nothing exactly at the pin: the inertia the author
 * asked for, so that it settles rather than stops. Whatever more the same hand
 * sends is absorbed: the rest of a quick turn of several notches, a trackpad's
 * momentum, a key held down.
 *
 * The next scroll opens the doors, and the page is held again while they do
 * (the same day, the author's asking: they must open at the same pace however
 * much or however fast the page is scrolled). The one after brings Presence
 * on, held the same way (the author's asking again, the same day). Each such
 * scroll moves the page NUDGE_PX past the beat's place, where nothing on the
 * screen moves with it, and the beat starts: the players wait for the page to
 * go past their place. The rest of that scroll is absorbed, and so is every
 * scroll down until the beat has played. Before, a quick turn carried the
 * page on through text 1's fade while the doors were still opening, and
 * dragged them open to keep up.
 *
 * Once the last beat has played, a new turn after GESTURE_GAP_MS of quiet
 * scrolls on as ever, into the wash.
 *
 * These are the only places on the page where the scroll is held, at the
 * author's asking. Only on the way down; going back up is never held. A finger
 * is followed as it drags to the pin and, once lifted, the page glides on from
 * the finger's own speed. The scrollbar is left alone. While the doors' frames
 * are still loading, nothing waits on them.
 *
 * The listeners that can hold the scroll are on the page only while it is
 * above the last beat's place. A wheel listener that may cancel makes the
 * browser wait for the page's script before every scroll it starts, and the
 * rest of the page has nothing to wait for.
 */
/** px/s the page leaves at, for a wheel or a key: about a turn of the wheel. */
const ARRIVE_SPEED = 900
/** The glide's length, s: 345px at ARRIVE_SPEED is 1.15s. */
const ARRIVE_MIN_S = 0.4
const ARRIVE_MAX_S = 1.3
/**
 * Quiet that ends a turn of the hand, ms. A quick turn's notches come 30–100ms
 * apart and a trackpad's momentum every 16ms. A hand that stops to look and
 * turns again is well past it.
 */
const GESTURE_GAP_MS = 250
/**
 * The glide's last pixels, where it is still easing in but no longer seen to
 * move. A new turn that comes then finds the page arrived: they are covered at
 * once and the turn opens the doors.
 */
const SETTLED_PX = 4
/**
 * How far past the pin the page must go for the doors to open. Not 0: a pin at
 * 345.14px leaves the page a fraction of a pixel either side of it.
 */
const PAST_PIN_PX = 2
/**
 * How long after a finger is lifted its fling may still be carrying the page,
 * ms. A hard flick on a phone decelerates over two seconds or so.
 */
const FLING_MS = 3000

/**
 * A phone's opening, in steps (2026-11-23, the author's asking; see
 * `stepsDevice` in lib/played-beat.ts and the steps' effect in
 * `HeroAnimation`).
 *
 * Before, a phone scrolled the opening natively while the doors played at
 * their own pace: a single swipe carried the page through Presence's short
 * stay, the dark and For Mind in well under the doors' 1.6s, so Presence was
 * often never seen; a tap on the way skipped to For Mind; and the menu's
 * blocking touch listener made every swipe wait on a page busy decoding the
 * doors' frames, which read as sticking.
 *
 * Now the page does not scroll at all until For Mind (`LOCK_CLASS`, CSS in
 * app/globals.css). Each swipe up, or a tap, is one step: the menu goes and
 * text 1 comes (1); the handles turn, the doors open and Presence comes
 * through them (2); For Mind comes up from below into its place (3), and from
 * there the page scrolls as any page. A swipe down goes a step back while the
 * page is held. A swipe while the doors are still opening waits for them, so
 * Presence cannot be skipped; and nothing waits on them for longer than
 * `STEPS_DOORS_MAX_MS`, so the page can never be left held.
 */
const LOCK_CLASS = "hero-lock"
/** A swipe: at least this far, px, and more up or down than sideways. */
const SWIPE_PX = 36
/** A tap: moved less than this, px, and lifted within TAP_MS. */
const TAP_PX = 12
const TAP_MS = 400
/** A turn of a wheel or a key on a tablet: one step per hand (GESTURE_GAP_MS of quiet between two). */
const WHEEL_STEP_PX = 30
/** The menu's slide, ms: a step taken within it waits for it. */
const MENU_STEP_MS = 450
/** Longest the third step waits on the doors, ms, whatever their frames do. */
const STEPS_DOORS_MAX_MS = 6000
/** For Mind coming up, ms, where the browser cannot glide the page itself. */
const MIND_GLIDE_MS = 900
/** Longest the glide to For Mind is waited on before the page is put there, ms. */
const MIND_GLIDE_MAX_MS = 1800

/** A played beat, as the scroll's hold sees it. */
type Beat = {
  /** Its place, px of real scrolling past the pin: on past it, off before. */
  at: () => number
  /** How far it has played, 0 → 1; 1 also while it cannot play at all. */
  done: () => number
}

/**
 * Holds the first scroll down at the pin, and every scroll down while a beat
 * plays. `beats` are in the order they come. Returns its undoing.
 */
function holdScroll(el: HTMLElement, beats: Beat[], doors?: DoorsStep): () => void {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
  // How far the page still has to go: the section's own top on the screen.
  const rest = () => el.getBoundingClientRect().top

  let wrote = 0
  const to = (y: number) => {
    window.scrollTo({ top: y, behavior: "instant" })
    wrote = window.scrollY
  }

  // The glide: a cubic from the speed it leaves at to rest. With `lead` 3 it
  // is the plain ease-out; under 3 it leaves slower than that and gathers
  // first, as it must when a finger lets go of it slowly.
  let raf = 0
  let gliding = false
  let from = 0
  let span = 0
  let lead = 0
  let start = 0
  let length = 0

  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
    gliding = false
  }

  const step = (now: number) => {
    // Something else has moved the page (the scrollbar): it is theirs.
    if (Math.abs(window.scrollY - wrote) > 2) return stop()
    const s = clamp01((now - start) / length)
    to(from + span * ((s * s * s - 2 * s * s + s) * lead + (3 - 2 * s) * s * s))
    if (s < 1) raf = requestAnimationFrame(step)
    else stop()
  }

  const glide = (speed: number) => {
    stop()
    const d = rest()
    if (d <= 0.5) return
    if (reduce.matches) return to(window.scrollY + d)
    from = window.scrollY
    wrote = from
    span = d
    length =
      1000 *
      Math.min(ARRIVE_MAX_S, Math.max(ARRIVE_MIN_S, (3 * d) / Math.max(speed, ARRIVE_SPEED)))
    lead = Math.min(3, (speed * length) / 1000 / d)
    start = performance.now()
    gliding = true
    raf = requestAnimationFrame(step)
  }

  // A new turn in the glide's last pixels: they are covered at once.
  const land = () => {
    if (!gliding) return
    stop()
    to(window.scrollY + rest())
  }

  /** Past the last beat's resting place, nothing here holds the page. */
  const end = () => beats[beats.length - 1].at() + NUDGE_PX + 1

  /**
   * Whether the page takes a scroll down, rather than the browser. `same` is
   * whether it comes from a hand already being held: within GESTURE_GAP_MS of
   * the last turn, or a key held down.
   */
  let held = false
  const take = (same: boolean): boolean => {
    // On the way back up the hero is a plain screen: nothing is held.
    if (heroUp.on) {
      held = false
      return false
    }
    // Above the pin: carried there.
    if (rest() > SETTLED_PX) {
      held = true
      if (!gliding) glide(ARRIVE_SPEED)
      return true
    }
    if (-rest() > end()) {
      held = false
      return false
    }
    // The rest of a hand already held, whether it brought the page in or
    // started a beat.
    if (held && same) return true
    land()
    const x = -rest()
    // The last beat the page is past: while it plays, the page waits.
    let i = beats.length - 1
    while (i >= 0 && x <= beats[i].at()) i--
    if (i >= 0 && beats[i].done() < 1) {
      held = true
      return true
    }
    // The next one: this scroll starts it.
    const next = beats[i + 1]
    if (!next) {
      held = false
      return false
    }
    held = true
    to(window.scrollY + next.at() + NUDGE_PX - x)
    return true
  }

  /**
   * The doors following the scroll (see OPEN_WHEEL_PX). `d` is a share of the
   * whole opening, + down, − up; `same` whether it is the rest of a hand
   * already at it. True if the doors took it, and the page is not to move.
   */
  let stepHand = false // the current hand is opening or closing the doors
  const atPin = () => {
    if (gliding && rest() <= SETTLED_PX) land()
    return !gliding && rest() <= SETTLED_PX && -rest() <= beats[0].at()
  }
  const canStep = (d: number, same: boolean) => {
    if (!doors || heroUp.on || reduce.matches || !doors.active()) return false
    if (!same) stepHand = false
    // The rest of a hand held for something else (bringing the page in): the
    // hold below absorbs it.
    if (held && same && !stepHand) return false
    if (!atPin()) return false
    return d > 0 || doors.target() > 0 || (stepHand && same)
  }
  const stepBy = (d: number, same: boolean): boolean => {
    if (!doors || !canStep(d, same)) return false
    stepHand = true
    held = true
    if (doors.nudge(d) && d > 0) {
      // Fully open: on past their place, as a held scroll would have taken
      // the page, and the rest of this hand is absorbed while they finish.
      to(window.scrollY + beats[0].at() + NUDGE_PX + rest())
      stepHand = false
    }
    return true
  }

  // The wheel, and a trackpad, which the browser sends as one.
  let lastWheel = -Infinity
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
    const gap = e.timeStamp - lastWheel
    lastWheel = e.timeStamp
    if (e.cancelable && e.deltaY !== 0) {
      const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1)
      if (stepBy(px / OPEN_WHEEL_PX, gap < GESTURE_GAP_MS)) {
        e.preventDefault()
        return
      }
    }
    if (e.deltaY < 0) {
      stop()
      held = false
      return
    }
    if (e.deltaY === 0 || !e.cancelable) return
    if (take(gap < GESTURE_GAP_MS)) e.preventDefault()
  }

  // The keys that scroll down. One held down repeats as the same hand.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
    const down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey)
    const up = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey)
    if (!down && !up) return
    const t = e.target
    if (t instanceof HTMLElement && (t.isContentEditable || t.closest("input, textarea, select, button"))) return
    if (stepBy(down ? OPEN_KEY : -OPEN_KEY, e.repeat)) {
      e.preventDefault()
      return
    }
    if (down && take(e.repeat)) e.preventDefault()
  }

  // A finger. What the touch is is settled on its first move, the only one
  // the browser lets the page cancel. Going down above the pin, it brings the
  // page in: the page follows the finger, as far as the pin and no further,
  // and once it is lifted glides on from the finger's speed. Going down where
  // it starts a beat, or while one plays, it is held whole. Anything else is the
  // browser's.
  type Touching = { x: number; y: number; at: number; v: number; mode: "arrive" | "hold" | "step" | "native" | null }
  let touch: Touching | null = null
  const onTouchStart = (e: TouchEvent) => {
    touch = null
    fingerUntil = Infinity
    if (e.touches.length !== 1) return
    const p = e.touches[0]
    touch = { x: p.clientX, y: p.clientY, at: e.timeStamp, v: 0, mode: null }
  }
  const onTouchMove = (e: TouchEvent) => {
    if (!touch) return
    if (e.touches.length !== 1) {
      touch = null
      return
    }
    const p = e.touches[0]
    const dy = touch.y - p.clientY
    let first = false
    if (touch.mode === null) {
      // A finger at the pin opens or closes the doors as it drags.
      if (e.cancelable && Math.abs(dy) >= Math.abs(p.clientX - touch.x) && canStep(dy, false)) {
        touch.mode = "step"
        first = true
      }
    }
    if (touch.mode === "step") {
      e.preventDefault()
      stepBy(dy / OPEN_TOUCH_PX, !first)
      // Its speed, for the carry when it is lifted (see FLICK_S).
      const dt = e.timeStamp - touch.at
      if (dt > 0) touch.v = first ? (dy / dt) * 1000 : 0.75 * ((dy / dt) * 1000) + 0.25 * touch.v
      // Fully open: the page has gone on, and the rest of the drag is held.
      if (-rest() > beats[0].at()) touch.mode = "hold"
      touch.x = p.clientX
      touch.y = p.clientY
      touch.at = e.timeStamp
      return
    }
    if (touch.mode === null) {
      // A tap leaves a glide running. A drag takes the page from it.
      stop()
      if (!e.cancelable || dy <= 0 || dy < Math.abs(p.clientX - touch.x)) touch.mode = "native"
      else if (rest() > SETTLED_PX) touch.mode = "arrive"
      else touch.mode = take(false) ? "hold" : "native"
    }
    if (touch.mode === "native") return
    e.preventDefault()
    if (touch.mode === "hold") return
    const y = window.scrollY
    to(Math.max(0, Math.min(y + rest(), y + dy)))
    const dt = e.timeStamp - touch.at
    if (dt > 0) touch.v = 0.75 * ((dy / dt) * 1000) + 0.25 * touch.v
    touch.x = p.clientX
    touch.y = p.clientY
    touch.at = e.timeStamp
  }
  const onTouchEnd = (e: TouchEvent) => {
    const t = touch
    touch = null
    fingerUntil = performance.now() + FLING_MS
    // A swipe at the doors carries them on (see FLICK_S).
    if (t?.mode === "step") {
      const v = e.timeStamp - t.at > 80 ? 0 : t.v
      if (Math.abs(v) >= FLICK_MIN_SPEED) stepBy((v * FLICK_S) / OPEN_TOUCH_PX, true)
      return
    }
    if (t?.mode !== "arrive") return
    // A finger that stopped before it was lifted throws nothing; one that
    // turned back up leaves the page where it is.
    const v = e.timeStamp - t.at > 80 ? 0 : t.v
    if (v >= 0) glide(v)
  }

  // The fence (2026-10-26, on mobile). A phone does not always let the page
  // cancel a touch: a touchmove that comes while the page's script is busy
  // (the frames being decoded) or while a fling is still running arrives with
  // `cancelable` false, and the browser scrolls it natively, momentum and all.
  // Nothing above can hold that. It carried the page from the doors straight
  // into For Mind's white with Presence never played, or from Presence past
  // For Mind into For Body while For Mind's row was still rising.
  //
  // So while a finger is down, or its fling may still be running, a page
  // scrolled past the place of the first beat that has not yet played to the
  // end is put back there, NUDGE_PX past it: where a held scroll would have
  // left it. That starts the beat if it has not started, and the page waits
  // while it plays, exactly as with a held scroll. Only ever downward; going
  // back up is never fenced. The wheel, the keys and the scrollbar are left as
  // they were: a computer cancels them reliably, and the scrollbar is the
  // reader's.
  //
  // It listens in the capture phase, so the page is put back before the
  // beats' own scroll listeners read it: a beat further down sees the page
  // short of its place and does not start.
  let fingerUntil = 0
  const fence = () => {
    if (performance.now() > fingerUntil || heroUp.on) return
    const x = -rest()
    if (x <= 0) return
    let k = 0
    while (k < beats.length && beats[k].done() >= 1) k++
    if (k === beats.length) return
    const limit = beats[k].at() + NUDGE_PX
    if (x <= limit + 1) return
    stop()
    held = true
    to(window.scrollY + limit - x)
  }

  // On the page only while it is short of the last beat's resting place, or
  // being carried to the pin.
  let armed = false
  const arm = () => {
    const want = gliding || -rest() <= end()
    if (want === armed) return
    armed = want
    if (want) {
      window.addEventListener("wheel", onWheel, { passive: false })
      window.addEventListener("touchmove", onTouchMove, { passive: false })
    } else {
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("touchmove", onTouchMove)
    }
  }

  arm()
  window.addEventListener("scroll", fence, { passive: true, capture: true })
  window.addEventListener("scroll", arm, { passive: true })
  window.addEventListener("resize", arm)
  window.addEventListener("keydown", onKeyDown)
  window.addEventListener("touchstart", onTouchStart, { passive: true })
  window.addEventListener("touchend", onTouchEnd, { passive: true })
  window.addEventListener("touchcancel", onTouchEnd, { passive: true })
  return () => {
    stop()
    window.removeEventListener("wheel", onWheel)
    window.removeEventListener("touchmove", onTouchMove)
    window.removeEventListener("scroll", fence, { capture: true })
    window.removeEventListener("scroll", arm)
    window.removeEventListener("resize", arm)
    window.removeEventListener("keydown", onKeyDown)
    window.removeEventListener("touchstart", onTouchStart)
    window.removeEventListener("touchend", onTouchEnd)
    window.removeEventListener("touchcancel", onTouchEnd)
  }
}

export function HeroAnimation() {
  const containerRef = useRef<HTMLDivElement>(null)
  // The pinned screen, whose height is the section's vh.
  const stickyRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Text 1's clip to the opening and its fade in, which belong to the doors
  // and are written by their player (see `paint`), not by React.
  const text1DoorsRef = useRef<HTMLDivElement>(null)
  // Presence's beat, written by its player (see the second effect), not by
  // React: text 1's fade, the field, the sculpture and the line, and the scale
  // the three share, as `--presence-scale` on the stage.
  const stageRef = useRef<HTMLDivElement>(null)
  const text1OutRef = useRef<HTMLDivElement>(null)
  const presenceLayerRef = useRef<HTMLDivElement>(null)
  const haloRef = useRef<HTMLDivElement>(null)
  const sculptureRef = useRef<HTMLImageElement>(null)
  const captionRef = useRef<HTMLDivElement>(null)
  // The wash to white, the start of For Mind's beat, written by its player
  // with the lift that goes with it, as `--exit-lift` on the stage.
  const washRef = useRef<HTMLDivElement>(null)
  // The field's rings run only while it can be seen.
  const [haloLive, setHaloLive] = useState(false)
  // 1 while the section is a full approach away from pinning, 0 once pinned.
  const [arrive, setArrive] = useState(1)
  // How far each played beat has gone, 0 → 1, for the scroll's hold to wait
  // on. The doors read 1 while they cannot play, so that nothing waits on
  // frames still loading.
  const doorsRef = useRef<() => number>(() => 1)
  const presenceRef = useRef<() => number>(() => 1)
  const mindRef = useRef<() => number>(() => 1)
  // Shuts the doors at once, on frame 0, rather than playing them shut.
  const shutDoorsRef = useRef<() => void>(() => {})
  // Opens them at once, on their last frame (see `skip`).
  const openDoorsRef = useRef<() => void>(() => {})
  // Skips the opening, as a tap does (see `skip`), for frames that never come.
  const skipRef = useRef<() => void>(() => {})
  // A phone once turned wider than its frames cover (see PHONE_FRAME_URLS).
  const [wide, setWide] = useState(false)
  // The doors following the scroll at the pin (see OPEN_WHEEL_PX), for the
  // scroll's hold.
  const stepRef = useRef<DoorsStep | null>(null)
  // A phone's steps (see the steps' effect): open the doors, or let them
  // close, with the page standing at the top; and where they stand.
  const forceOpenRef = useRef<(v: boolean) => void>(() => {})
  const doorsNowRef = useRef<() => { pos: number; ready: boolean; broken: boolean }>(() => ({
    pos: 0,
    ready: false,
    broken: false,
  }))

  // The doors: loaded, decoded, played and drawn here, outside React. They
  // change every frame for a second and a bit, and nothing else on the page
  // needs to hear of it.
  useEffect(() => {
    const el = containerRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!el || !canvas || !ctx) return

    // A narrow screen takes the phone's frames (see PHONE_FRAME_URLS), unless
    // it has once been turned wider than they cover.
    const phone = !wide && window.matchMedia(PHONE_MEDIA).matches
    // Where the browser scrolls the page by itself (see `holdScroll`'s effect
    // below): the doors open at their own pace once the page is past the pin.
    const native = !holds()
    const urls = phone ? PHONE_FRAME_URLS : FRAME_URLS
    const budget = phone ? PHONE_BITMAP_BUDGET_PX : BITMAP_BUDGET_PX
    // A frame's whole width, in its own file's pixels, and where the file
    // starts in it: a phone frame is the middle of a whole one.
    const wholeW = (img: HTMLImageElement) => img.naturalWidth / (phone ? PHONE_CROP_SHARE : 1)
    const offsetX = (img: HTMLImageElement) => (wholeW(img) - img.naturalWidth) / 2

    const imgs: HTMLImageElement[] = []
    let loadedCount = 0
    let ready = false // every frame has arrived, and been decoded if it can be
    let broken = false // a frame did not arrive: the doors cannot be played
    let disposed = false

    let pos = 0 // where the doors stand, 0 shut → 1 open
    let open = false // where they are going
    let primed = false
    // Opened by a phone's step, the page still at the top (see the steps).
    let forced = false
    // While the frames are still on their way the page waits for them, but
    // only so long (DOORS_WAIT_MS from the scroll that asked for them). On a
    // phone the frames can take some seconds, and reading 1 meanwhile let the
    // next scroll go straight on to Presence and For Mind with the doors still
    // shut, then opened them out of sight (2026-10-26, on mobile).
    let askedAt = 0
    doorsRef.current = () =>
      ready ? pos : askedAt && performance.now() - askedAt > DOORS_WAIT_MS ? 1 : 0
    // Past the wait, or at once for frames that failed, the opening is
    // skipped rather than let the page go on over shut doors (2026-11-12, see
    // DOORS_WAIT_MS).
    let giveUpTimer = 0
    const giveUp = () => {
      window.clearTimeout(giveUpTimer)
      giveUpTimer = 0
      if (disposed || ready || askedAt <= 0 || heroUp.on) return
      // Not where the page scrolls by itself: nothing holds the reader at the
      // doors there, so there is nothing to skip, and the skip's jump down the
      // page would only take the scroll out of their hand. The doors open
      // when their frames arrive.
      if (native) return
      skipRef.current()
    }
    let raf = 0
    let last = 0
    let breath = 0 // frames the handles have turned in a breath (BREATH_FRAMES)
    let aim = 0 // where the scroll wants them, while the page is at the pin (OPEN_WHEEL_PX)…
    let target = 0 // …to the nearest whole frame, where they come to rest
    let breathRaf = 0

    // The canvas's layout size, which text 1's clip is given in.
    let cssW = 0
    let cssH = 0

    /**
     * Each frame decoded ahead of time, cut to the part of it the canvas shows
     * and scaled to the canvas's own pixels. Drawn from its <img>, a frame is
     * decoded the first time it is drawn, some 20ms for a 2667 × 1500 JPEG,
     * and the browser is free to let it go and decode it again the next time:
     * a second stutter, under the first. On a phone the canvas shows about a
     * quarter of the frame's width, so the cut is most of the saving there,
     * 4MB a frame instead of 16. Past BITMAP_BUDGET_PX the frames in motion
     * are kept smaller, and enlarged as they are drawn.
     */
    let bitmaps: (ImageBitmap | null)[] = []
    let fitW = 0
    let fitH = 0
    let fitX = 0
    let fitDW = 0
    let generation = 0
    let rebuild = 0

    const decode = async () => {
      if (loadedCount < FRAME_COUNT || typeof createImageBitmap !== "function") return
      const W = canvas.width
      const H = canvas.height
      const known = imgs.find((img) => img.naturalWidth > 0)
      if (!known || !W || !H || (W === fitW && H === fitH)) return
      const gen = ++generation
      const nw = known.naturalWidth
      const nh = known.naturalHeight
      // The canvas shows the middle of a whole frame; a phone's file is the
      // middle of one already, `off` in from its left edge.
      const whole = wholeW(known)
      const off = offsetX(known)
      const scale = H / nh
      const sx = Math.floor(Math.max(0, (whole * scale - W) / 2 / scale - off))
      const sw = nw - 2 * sx
      // Never enlarged here: a canvas taller than the frame scales it up as
      // it draws, as it did before.
      const k = Math.min(1, scale)
      // The first frame, the one that stands still, is kept whole; the ones
      // in motion share what the budget leaves.
      const px = sw * k * nh * k
      const m = Math.min(1, Math.max(0.3, Math.sqrt((budget - px) / (FRAME_COUNT - 1) / px) || 0))
      const cut = (img: HTMLImageElement, i: number) =>
        img.naturalWidth > 0
          ? createImageBitmap(img, sx, 0, sw, nh, {
              resizeWidth: Math.round(sw * k * (i === 0 ? 1 : m)),
              resizeHeight: Math.round(nh * k * (i === 0 ? 1 : m)),
              resizeQuality: "high",
            })
          : Promise.resolve(null)
      try {
        // One at a time on every screen, each first decoded by the browser
        // off the page's own thread (`img.decode()`), with a pause between two
        // so that a touch or a turn of the wheel is answered in between, and
        // the memory rises gradually rather than all at once. Until 2026-11-20
        // a computer cut all 38 at once, and each cut decoded its frame on the
        // page's thread: the page froze for 477ms as the last frame arrived,
        // measured on a fast desktop (the audit). A phone already went one at
        // a time (see PHONE_FRAME_URLS), but without the decode first or the
        // pause, and still froze for 143ms.
        const made: (ImageBitmap | null)[] = []
        for (let i = 0; i < imgs.length; i++) {
          if (disposed || gen !== generation) break
          await imgs[i].decode().catch(() => {})
          if (disposed || gen !== generation) break
          made.push(await cut(imgs[i], i))
          await new Promise((r) => window.setTimeout(r, 0))
        }
        if (disposed || gen !== generation) {
          made.forEach((b) => b?.close())
          return
        }
        bitmaps.forEach((b) => b?.close())
        bitmaps = made
        fitW = W
        fitH = H
        fitX = (W - whole * scale) / 2 + (off + sx) * scale
        fitDW = sw * scale
        paint()
      } catch {
        // Left drawing from the images, as it always did.
      }
    }

    const has = (i: number) =>
      (fitW === canvas.width && fitH === canvas.height && !!bitmaps[i]) ||
      (!!imgs[i] && imgs[i].complete && imgs[i].naturalWidth > 0)

    const draw = (i: number, W: number, H: number) => {
      const bitmap = fitW === W && fitH === H ? bitmaps[i] : null
      if (bitmap) {
        ctx.drawImage(bitmap, fitX, 0, fitDW, H)
        return
      }
      const img = imgs[i]
      const s = H / img.naturalHeight
      ctx.drawImage(img, (W - wholeW(img) * s) / 2 + offsetX(img) * s, 0, img.naturalWidth * s, H)
    }

    let haloOn = false
    const paint = () => {
      // Once the doors themselves come past the breath, it is theirs.
      if (breath > 0 && pos * (FRAME_COUNT - 1) >= breath) breath = 0
      const f = Math.max(pos * (FRAME_COUNT - 1), breath)

      // Text 1 lights up from 5% at frame 20 to full at frame 32. It is
      // clipped to the opening, so it also gets *wider* as the doors slide
      // apart: the reveal is as much the clip as the light. The canvas draws
      // each frame scaled to its height and centred, so the gap's percentages
      // go through that same fit to land on the doors.
      // Text 1, at the top where the menu was, goes as the doors part.
      if (text1DoorsRef.current) {
        text1DoorsRef.current.style.opacity = String(1 - ease(ramp(f, T1_GONE_FROM, T1_GONE_AT)))
      }
      // Presence, behind the doors: clipped to the opening, which is why it
      // also gets wider as they slide apart. The gap's percentages go through
      // the same fit the canvas draws each frame with.
      const layer = presenceLayerRef.current
      if (layer && cssW > 0) {
        const drawnW = cssH * FRAME_ASPECT
        const left = (cssW - drawnW) / 2
        const [gapL, gapR] = gapAt(f)
        const clip = `inset(0 ${Math.max(0, cssW - left - gapR * drawnW)}px 0 ${Math.max(0, left + gapL * drawnW)}px)`
        layer.style.clipPath = clip
        layer.style.setProperty("-webkit-clip-path", clip)
        const halo = ease(ramp(f, P_HALO[0], P_HALO[1]))
        const grow = ramp(f, P_SCULPTURE[0], P_SCULPTURE[1])
        layer.style.setProperty("--presence-scale", String(0.65 + 0.35 * easeOut(ramp(f, P_HALO[0], FRAME_COUNT - 1))))
        if (haloRef.current) haloRef.current.style.opacity = String(halo)
        if (sculptureRef.current) {
          sculptureRef.current.style.opacity = String(ease(grow))
          // Out of the dark (2026-11-16, the author's asking; it came out of a light for an hour): black at first, its own tone at the end.
          sculptureRef.current.style.filter = grow >= 1 ? "" : `brightness(${ease(grow).toFixed(3)})`
        }
        if (captionRef.current) captionRef.current.style.opacity = String(ease(ramp(f, P_LINE[0], P_LINE[1])))
        // The field's rings run only while it can be seen.
        if (halo > 0 !== haloOn) {
          haloOn = halo > 0
          setHaloLive(haloOn)
        }
      }

      const W = canvas.width
      const H = canvas.height
      const i = Math.min(Math.floor(f), FRAME_COUNT - 1)
      if (!W || !H || !has(i)) return
      ctx.globalAlpha = 1
      ctx.clearRect(0, 0, W, H)
      draw(i, W, H)
      // Between two frames the next is faded in over the last, by how far
      // the doors have come from one to the other. Both are opaque, so this is
      // a true mix of the two, as a film editor's frame blending is.
      const t = f - i
      if (t > 0.002 && i + 1 < FRAME_COUNT && has(i + 1)) {
        ctx.globalAlpha = t
        draw(i + 1, W, H)
        ctx.globalAlpha = 1
      }
    }

    const moving = () => (open ? pos < 1 : pos !== target)

    const tick = (now: number) => {
      raf = 0
      // Held to a twentieth of a second, so a tab coming back from the
      // background carries on where it was rather than leaping to the end.
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60
      last = now
      if (open) pos = Math.min(1, pos + dt / DOORS_S)
      else {
        // Following the scroll: eased toward where it wants them, never
        // faster than STEP_FASTEST_S for the whole way.
        const most = dt / STEP_FASTEST_S
        const least = (dt * STEP_SLOWEST_FPS) / (FRAME_COUNT - 1)
        const gap = target - pos
        const move = Math.min(most, Math.max(least, Math.abs(gap) * (1 - Math.exp(-dt / STEP_LAG_S))))
        pos = Math.abs(gap) <= move ? target : pos + Math.sign(gap) * move
      }
      paint()
      if (moving()) raf = requestAnimationFrame(tick)
    }

    // A page scrolled back up above the pin finds them shut, the handles
    // there at once (see `rewind` in lib/played-beat.ts).
    shutDoorsRef.current = () => {
      if (pos === 0 && !raf && !breath) return
      cancelAnimationFrame(breathRaf)
      breathRaf = 0
      breath = 0
      target = aim = 0
      cancelAnimationFrame(raf)
      raf = 0
      pos = 0
      paint()
    }

    // A click or a tap that skips the opening finds them open (see `skip`).
    openDoorsRef.current = () => {
      cancelAnimationFrame(raf)
      raf = 0
      pos = 1
      target = aim = 1
      open = true
      askedAt = -Infinity
      paint()
    }

    stepRef.current = {
      active: () => ready && !disposed,
      target: () => target,
      nudge: (d: number) => {
        aim = clamp01(Math.min(aim, target + 0.5 / (FRAME_COUNT - 1)) + d)
        target = Math.round(aim * (FRAME_COUNT - 1)) / (FRAME_COUNT - 1)
        if (!open && !raf && pos !== target) {
          last = 0
          raf = requestAnimationFrame(tick)
        }
        return target >= 1
      },
    }

    heroDoors.breathe = (holdS = BREATH_HOLD_S) => {
      if (!ready || breathRaf || raf || open || pos > 0 || target > 0) return false
      const t0 = performance.now()
      const all = BREATH_UP_S + holdS + BREATH_DOWN_S
      const step = (now: number) => {
        breathRaf = 0
        // The doors started: the breath stops where it is and they carry on
        // from it (see `paint`).
        if (open || pos > 0 || target > 0) return
        const t = (now - t0) / 1000
        breath =
          t < BREATH_UP_S
            ? BREATH_FRAMES * ease(t / BREATH_UP_S)
            : t < BREATH_UP_S + holdS
              ? BREATH_FRAMES
              : BREATH_FRAMES * (1 - ease(Math.min(1, (t - BREATH_UP_S - holdS) / BREATH_DOWN_S)))
        paint()
        if (t < all) breathRaf = requestAnimationFrame(step)
        else {
          breath = 0
          paint()
        }
      }
      breathRaf = requestAnimationFrame(step)
      return true
    }

    const play = () => {
      if (!ready || raf || !moving()) return
      last = 0
      raf = requestAnimationFrame(tick)
    }

    // Looked at again each frame while the doors wait for Presence to go off.
    let waiting = 0
    const measure = () => {
      const top = el.getBoundingClientRect().top
      // Past the pin, not at it: the page comes to rest at the pin first (see
      // `holdScroll`), and the doors wait for the next scroll.
      const want = !heroUp.on && (forced || top < -PAST_PIN_PX)
      // Sent shut from inside the hero, they stay open until Presence has
      // gone off, and then close by their frames (2026-10-28, the author's
      // asking).
      const wait = !want && primed && !heroUp.on && pos > 0 && presenceRef.current() > 0
      const was = open
      open = want || wait
      if (open) target = aim = 1
      // Back from text 1 or Presence: one step shut, and they wait there, ajar.
      else if (was && primed) {
        aim = Math.max(0, Math.min(target, pos - RETURN_STEP))
        target = Math.round(aim * (FRAME_COUNT - 1)) / (FRAME_COUNT - 1)
      }
      // Above the pin they go shut, as they always have.
      if (!open && top > SETTLED_PX) target = aim = 0
      // Where the page scrolls by itself, back at the pin they close all the
      // way: there is no held scroll up there to close them step by step.
      if (!open && native) target = aim = 0
      if (wait && !waiting) {
        waiting = requestAnimationFrame(() => {
          waiting = 0
          measure()
        })
      }
      if (!want) {
        askedAt = 0
        window.clearTimeout(giveUpTimer)
        giveUpTimer = 0
      } else if (!askedAt) {
        askedAt = performance.now()
        // Asked for before the frames could play: they have DOORS_WAIT_MS to
        // be ready, or none at all if they have failed.
        if (!ready) giveUpTimer = window.setTimeout(giveUp, broken ? 0 : DOORS_WAIT_MS)
      }
      if (!primed) {
        // A page that opens part-way down, restored or followed from a link,
        // finds the doors already open rather than opening them out of sight.
        primed = true
        pos = open ? 1 : 0
        // Nor does it wait on their frames.
        if (open) askedAt = -Infinity
        paint()
      }
      play()
    }

    // The backing store follows the canvas's layout size: offsetWidth and
    // offsetHeight ignore the settle/lift transform, so it stays stable while
    // the section moves. The frames are cut again once it has settled.
    const resize = () => {
      cssW = canvas.offsetWidth
      cssH = canvas.offsetHeight
      const dpr = window.devicePixelRatio || 1
      const W = Math.round(cssW * dpr)
      const H = Math.round(cssH * dpr)
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
      }
      // A phone turned wider than its frames cover (to landscape) takes the
      // whole frames, loaded afresh: this effect runs again with `wide`.
      if (phone && cssH > 0 && cssW > cssH * FRAME_ASPECT * PHONE_CROP_SHARE + 1) {
        setWide(true)
        return
      }
      paint()
      window.clearTimeout(rebuild)
      rebuild = window.setTimeout(decode, 200)
    }

    let failed = 0
    const load = (i: number, then?: () => void) => {
      const img = new window.Image()
      // A frame that fails is counted all the same, and skipped when drawn,
      // so one missing file cannot keep the doors shut. More than two missing
      // (a browser that cannot read the files at all) and the doors are not
      // played: the opening is skipped (see `giveUp`).
      const settle = (ok: boolean) => {
        if (disposed) return
        if (!ok && ++failed > 2 && !broken) {
          broken = true
          if (askedAt > 0) giveUp()
        }
        // Whatever frame the doors stand at is drawn as soon as it arrives,
        // without waiting on the rest.
        paint()
        then?.()
        if (++loadedCount === FRAME_COUNT && !broken) {
          // They play once they are decoded, or from the images where that
          // cannot be done: a first play that stutters is the one everyone
          // sees. The scroll takes some turns to reach the pin, and decoding
          // takes a fraction of a second on a computer, a second or two on a
          // phone.
          decode().finally(() => {
            if (disposed) return
            ready = true
            play()
          })
        }
      }
      img.onload = () => settle(true)
      img.onerror = () => settle(false)
      img.src = urls[i]
      imgs[i] = img
    }
    // The first frame first, alone: it is the one on screen, and it would
    // otherwise share the connection with the 38 behind it. The page asks for
    // it early too (see the <link>s in the markup below).
    load(0, () => {
      for (let i = 1; i < FRAME_COUNT; i++) load(i)
    })

    forceOpenRef.current = (v: boolean) => {
      forced = v
      measure()
    }
    doorsNowRef.current = () => ({ pos, ready, broken })

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    measure()
    window.addEventListener("scroll", measure, { passive: true })
    window.addEventListener("resize", measure)
    window.addEventListener("pageshow", measure)
    return () => {
      disposed = true
      heroDoors.breathe = () => false
      stepRef.current = null
      forceOpenRef.current = () => {}
      doorsNowRef.current = () => ({ pos: 0, ready: false, broken: false })
      cancelAnimationFrame(breathRaf)
      doorsRef.current = () => 1
      shutDoorsRef.current = () => {}
      openDoorsRef.current = () => {}
      cancelAnimationFrame(raf)
      cancelAnimationFrame(waiting)
      window.clearTimeout(rebuild)
      window.clearTimeout(giveUpTimer)
      ro.disconnect()
      window.removeEventListener("scroll", measure)
      window.removeEventListener("resize", measure)
      window.removeEventListener("pageshow", measure)
      imgs.forEach((img) => {
        img.onload = null
        img.onerror = null
      })
      bitmaps.forEach((b) => b?.close())
    }
  }, [wide])

  // Presence's beat, and the wash that opens For Mind's: played here, outside
  // React, as the doors are (see `lib/played-beat.ts`). Each starts with the
  // scroll that nudges the page past its place and plays whatever the hand
  // does next; scrolled back before its place, it plays backwards, unless the
  // page has gone back past an earlier beat's place too.
  useEffect(() => {
    const el = containerRef.current
    const stage = stageRef.current
    if (!el || !stage) return
    const past = () => -el.getBoundingClientRect().top

    // Presence has no beat of its own since 2026-11-16: it comes through the
    // doors with their frames (see the doors' paint). Nothing here waits on
    // it, so the doors close at once on the way up.
    // The darkening and the lift that goes with it, read off the scroll
    // (WASH_VH; until 2026-11-22 the first half second of For Mind's played
    // beat). On the way back up the hero is a plain screen and it is off.
    let washShown = -1
    const darkening = () => {
      if (heroUp.on) return 0
      const [from, to] = washAt(stickyRef.current)
      return ease(ramp(past(), from, to))
    }
    let washRaf = 0
    const paintWash = () => {
      washRaf = 0
      const wash = darkening()
      if (Math.abs(wash - washShown) < 0.002) return
      washShown = wash
      if (washRef.current) washRef.current.style.opacity = wash.toFixed(3)
      stage.style.setProperty("--exit-lift", `${(-EXIT_LIFT_PX * wash).toFixed(2)}px`)
    }
    const kickWash = () => {
      if (!washRaf) washRaf = requestAnimationFrame(paintWash)
    }
    paintWash()
    window.addEventListener("scroll", kickWash, { passive: true })
    window.addEventListener("resize", kickWash)

    // Only the last beat the page has gone back before plays backward: the
    // ones after it go straight back to their start (see `rewind`). Above the
    // pin they all do, the doors with them, so a page scrolled back to the top
    // finds the handles there at once.
    //
    // Going up, nothing plays backward (2026-10-27, the author's asking: the
    // doors opening and Presence coming on are for the way down only, and on
    // the way up the shut doors scroll down into view like the rest of the
    // page, in one steady movement, rather than appearing all at once).
    //
    // So a scroll up from For Mind lays the hero out as a plain screen
    // standing directly above For Mind (`heroUp`): its pin room is taken out
    // and For Mind's section no longer overlaps it, and the page is moved by
    // exactly what that shifts For Mind by, in the same frame, so nothing on
    // the screen moves. Every beat of the hero goes to its start at once: the
    // doors shut, Presence off, the wash off. For Mind's row stays where it
    // is. From there the page scrolls up through the shut doors as through
    // any other picture. Once the page is back at the pin, with the doors
    // filling the screen, the hero is laid out as before, unseen, and the next
    // scroll down plays everything again in order.
    //
    // A scroll up from inside the hero (Presence, or text 1) has no picture
    // above it to scroll in, so there the page is put at the pin, Presence
    // goes off quickly (PRESENCE_OFF_S) and the doors then close by their
    // frames, as they opened (2026-10-28, the author's asking; until then they
    // were shut at once). The page is not held meanwhile: scrolled on up, it
    // carries the doors down with it as they close.
    const section = el.nextElementSibling as HTMLElement | null
    // What React set, put back as it was.
    const height = el.style.height
    const marginTop = section?.style.marginTop ?? ""
    const setUp = (on: boolean) => {
      heroUp.on = on
      el.style.height = on ? "100vh" : height
      if (section) section.style.marginTop = on ? "0px" : marginTop
    }
    let lastY = window.scrollY
    let lastX = past()
    // While the doors are closing by their frames after a scroll up from
    // inside the hero: going above the pin then leaves them to finish.
    let closing = false

    // The hero as a plain screen above For Mind, the page moved by what that
    // shifts For Mind by, so nothing on screen moves.
    const layOutUp = () => {
      if (!section) return
      const s = section.getBoundingClientRect().top
      shutDoorsRef.current()
      rewind("presence")
      setUp(true)
      paintWash()
      const moved = section.getBoundingClientRect().top - s
      window.scrollTo({ top: window.scrollY + moved, behavior: "instant" })
      lastY = window.scrollY
      lastX = past()
    }

    // The bottom logo, back to the top of the page (2026-10-27: it used to
    // stop at For Body or at the doors). The browser's smooth scroll is
    // stopped by any scrollTo made while it runs, and the way up made two. So
    // the bottom menu says so first (TO_TOP_EVENT), and the hero is laid out
    // for the way up before the smooth scroll starts: from For Mind or below
    // as a plain screen of shut doors above For Mind, from inside the hero by
    // shutting the doors where they are. Either way no beat plays and nothing
    // is held on the way up, and nothing moves the page until it is at the top.
    const toTop = () => {
      if (heroUp.on) return
      const x = past()
      if (x <= 0) return
      if (x >= mindAt(stickyRef.current) && section) {
        layOutUp()
        return
      }
      shutDoorsRef.current()
      rewind("presence")
      heroUp.on = true
      paintWash()
    }
    window.addEventListener(TO_TOP_EVENT, toTop)

    // Where the page scrolls by itself (see `holdScroll`'s effect below),
    // nothing here moves the page while the reader scrolls: on the way back up
    // the hero is neither folded away nor the page set back at the pin. Each
    // was a scrollTo in the middle of a phone's own fling, and that is where
    // an iPhone 8 jumped. The reader simply scrolls back through the open
    // doors, and at the top they close.
    const native = !holds()

    const back = () => {
      const y = window.scrollY
      const up = y < lastY
      const wasX = lastX
      lastY = y
      lastX = past()
      const x = lastX

      if (heroUp.on) {
        if (x <= 0) {
          // Nothing here moves the page: a scrollTo would stop a smooth scroll
          // under way (the bottom logo's, back to the top) at the doors. What
          // changes is all below the screen, and the hero's top stays put.
          setUp(false)
        }
        return
      }

      // Only from within a screen of For Mind's place: further down the hero
      // is out of sight anyway, and the page is left to scroll undisturbed.
      const screen = stickyRef.current?.offsetHeight || window.innerHeight
      const atMind = mindAt(stickyRef.current)
      if (!native && up && wasX >= atMind && wasX < atMind + NUDGE_PX + screen && section) {
        layOutUp()
        // Already at the pin or above it (a page scrolled up a long way in
        // one go): back as it was at once.
        if (lastX <= 0) back()
        return
      }

      if (!up && x > PAST_PIN_PX) closing = false
      if (closing && doorsRef.current() === 0 && presenceRef.current() === 0) closing = false

      if (x < 0 && !closing) {
        shutDoorsRef.current()
        rewind("presence")
      }
      // Back up past Presence's resting place (2026-11-22: from anywhere
      // before For Mind's place until then; the scroll back through the
      // darkening now simply lightens it): the doors close.
      if (!native && up && x > PAST_PIN_PX && x < PRESENCE_REST_PX) {
        closing = true
        hurry("presence", PRESENCE_BEAT_S / PRESENCE_OFF_S)
        window.scrollTo({ top: y - x, behavior: "instant" })
        lastY = window.scrollY
        lastX = past()
      }
    }
    back()
    // In the capture phase, so that it runs before every beat's own listener
    // on the same scroll, whichever order they were added in: the beats then
    // read the page, and heroUp, as back has left them.
    window.addEventListener("scroll", back, { passive: true, capture: true })

    presenceRef.current = () => 0
    mindRef.current = darkening
    // For the top menu: it waits for the doors to be shut (see heroDoors).
    heroDoors.shut = () => doorsRef.current() === 0 && presenceRef.current() === 0
    return () => {
      heroDoors.shut = () => true
      window.removeEventListener("scroll", back, { capture: true })
      window.removeEventListener(TO_TOP_EVENT, toTop)
      if (heroUp.on) setUp(false)
      window.removeEventListener("scroll", kickWash)
      window.removeEventListener("resize", kickWash)
      cancelAnimationFrame(washRaf)
      presenceRef.current = () => 1
      mindRef.current = () => 1
    }
  }, [])

  // The page comes to rest where the doors fill the screen, and stays while
  // each beat plays (see holdScroll).
  // The page is held at the doors, and the scroll opens them, only where the
  // browser can play the site's scroll-tied movements (`hasScrollTimeline`).
  // Elsewhere — Safari before 26, every iPhone that cannot update past iOS 18,
  // the author's iPhone 8 among them — the page scrolls by itself, as any page
  // does, and the doors open at their own pace once it is past them
  // (2026-11-20, the audit, the author's choice "C with B"). Held, an iPhone 8
  // moved the page from this script on every touch, while the same script was
  // busy decoding the frames, and the doors stuttered. A reader in a hurry
  // there can now pass the doors before they have finished: that is the price
  // the author accepted. `?safari16` shows this version on a computer.
  // Since 2026-11-23 only on a computer, too (see `holds`): phones and tablets
  // scroll by themselves whatever their browser.
  useEffect(() => {
    const el = containerRef.current
    if (!el || !holds()) return
    // The doors alone since 2026-11-22: past them the page scrolls as ever.
    return holdScroll(el, [{ at: () => PAST_PIN_PX, done: () => doorsRef.current() }], {
      active: () => !!stepRef.current?.active(),
      target: () => stepRef.current?.target() ?? 0,
      nudge: (d) => stepRef.current?.nudge(d) ?? false,
    })
  }, [])

  // A phone's opening, in steps (2026-11-23; see LOCK_CLASS above for why).
  // The page is held — it cannot scroll at all — while the reader is at the
  // top of it, and each swipe up or tap takes one step: the menu away and text
  // 1 (1), the doors open and Presence (2), For Mind up into its place (3),
  // where the page is let go. A swipe down goes back a step while held. Back at
  // the top after scrolling, the page is held again where the reader left it.
  useEffect(() => {
    const el = containerRef.current
    if (!el || !stepsDevice()) return
    const root = document.documentElement
    const past = () => -el.getBoundingClientRect().top
    // 0 the menu down · 1 text 1 · 2 the doors open, Presence · 3 the page the reader's
    let step = 3
    let locked = false
    let waitUntil = 0
    let openedAt = 0
    // The doors opened by a step, with the page still at the top.
    let forcedOn = false
    // The page on its way down to For Mind (the third step).
    let gliding = false
    let raf = 0
    let glideTimer = 0

    const block = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault()
    }
    const lock = () => {
      if (locked) return
      locked = true
      heroSteps.locked = true
      root.classList.add(LOCK_CLASS)
      // For iOS before 16, where overflow alone does not stop a finger.
      window.addEventListener("touchmove", block, { passive: false })
    }
    const unlock = () => {
      if (!locked) return
      locked = false
      heroSteps.locked = false
      root.classList.remove(LOCK_CLASS)
      window.removeEventListener("touchmove", block)
    }
    const menu = (shown: boolean) => window.dispatchEvent(new CustomEvent(HERO_MENU_EVENT, { detail: shown }))
    const force = (v: boolean) => {
      forcedOn = v
      forceOpenRef.current(v)
    }

    // The doors have opened, or failed, or been waited on long enough.
    const doorsOpen = () => {
      const d = doorsNowRef.current()
      return (d.ready && d.pos >= 1) || d.broken || performance.now() - openedAt > STEPS_DOORS_MAX_MS
    }

    // Where the page stands with For Mind in its place, the hero letting go.
    const mindTop = () => {
      const vh = (stickyRef.current?.offsetHeight || window.innerHeight) / 100
      return el.getBoundingClientRect().top + window.scrollY + PRESENCE_REST_PX + SCROLL_VH * vh
    }
    const arrive = (top: number) => {
      gliding = false
      cancelAnimationFrame(raf)
      raf = 0
      window.clearTimeout(glideTimer)
      if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior: "instant" })
    }
    // The third step: the page let go and carried down to For Mind, so it
    // comes up from below into its place, the dark and all on the way. The
    // browser glides it where it can; elsewhere (iOS before 15.4) it is
    // carried a frame at a time. A finger put down on the way takes over.
    const toMind = () => {
      step = 3
      const top = mindTop()
      const from = window.scrollY
      unlock()
      gliding = true
      const t0 = performance.now()
      // Whatever the glide does, the page is in For Mind's place by then.
      glideTimer = window.setTimeout(() => gliding && arrive(top), MIND_GLIDE_MAX_MS)
      if ("scrollBehavior" in root.style) {
        window.scrollTo({ top, behavior: "smooth" })
        const watch = () => {
          raf = 0
          if (!gliding) return
          if (Math.abs(window.scrollY - top) <= 2 || performance.now() - t0 > MIND_GLIDE_MAX_MS) return arrive(top)
          raf = requestAnimationFrame(watch)
        }
        raf = requestAnimationFrame(watch)
      } else {
        const carry = (now: number) => {
          raf = 0
          if (!gliding) return
          const t = Math.min(1, (now - t0) / MIND_GLIDE_MS)
          window.scrollTo({ top: from + (top - from) * ease(t), behavior: "instant" })
          if (t < 1) raf = requestAnimationFrame(carry)
          else arrive(top)
        }
        raf = requestAnimationFrame(carry)
      }
    }

    const go = (dir: 1 | -1) => {
      if (!locked || gliding) return
      const now = performance.now()
      if (now < waitUntil) return
      if (dir > 0) {
        if (step === 0) {
          step = 1
          menu(false)
          waitUntil = now + MENU_STEP_MS
        } else if (step === 1) {
          step = 2
          openedAt = now
          force(true)
        } else if (step === 2 && doorsOpen()) {
          toMind()
        }
      } else if (step === 2) {
        step = 1
        force(false)
        waitUntil = now + MENU_STEP_MS
      } else if (step === 1 && heroDoors.shut()) {
        step = 0
        menu(true)
        waitUntil = now + MENU_STEP_MS
      }
    }

    // A finger: a swipe up or down, or a tap (not on a link or a button).
    let touch: { x: number; y: number; at: number } | null = null
    const onTouchStart = (e: TouchEvent) => {
      if (gliding) arrive(window.scrollY)
      if (!locked || e.touches.length !== 1) {
        touch = null
        return
      }
      const t = e.touches[0]
      touch = { x: t.clientX, y: t.clientY, at: e.timeStamp }
    }
    const onTouchEnd = (e: TouchEvent) => {
      const start = touch
      touch = null
      const t = e.changedTouches[0]
      if (!locked || !start || !t) return
      const dx = t.clientX - start.x
      // Up the glass is the way down the page.
      const dy = start.y - t.clientY
      if (Math.abs(dy) >= SWIPE_PX && Math.abs(dy) > Math.abs(dx)) return go(dy > 0 ? 1 : -1)
      if (Math.abs(dx) < TAP_PX && Math.abs(dy) < TAP_PX && e.timeStamp - start.at < TAP_MS) {
        if (e.target instanceof Element && e.target.closest("a, button, input, textarea, select")) return
        go(1)
      }
    }
    // A wheel or keys, on a tablet that has them: a step per hand.
    let wheelSum = 0
    let wheelAt = -Infinity
    let wheelUsed = false
    const onWheel = (e: WheelEvent) => {
      if (!locked) return
      if (e.timeStamp - wheelAt > GESTURE_GAP_MS) {
        wheelSum = 0
        wheelUsed = false
      }
      wheelAt = e.timeStamp
      if (wheelUsed) return
      wheelSum += e.deltaY
      if (Math.abs(wheelSum) < WHEEL_STEP_PX) return
      wheelUsed = true
      go(wheelSum > 0 ? 1 : -1)
    }
    const onKey = (e: KeyboardEvent) => {
      if (!locked || e.repeat) return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      if (e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey)) go(1)
      else if (e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey)) go(-1)
    }

    const atTop = () => window.scrollY <= 1 && past() <= 0
    const onScroll = () => {
      if (locked) {
        // A browser that let a finger through the hold after all: the steps
        // give way, and the page scrolls by itself as it used to.
        if (window.scrollY > 2) {
          unlock()
          step = 3
        }
        return
      }
      // Past the pin the doors stand open by the page's own place.
      if (forcedOn && past() > PAST_PIN_PX + 1) force(false)
      // Back at the top: held again, on the menu or on text 1, as left.
      if (!gliding && atTop()) {
        if (forcedOn) force(false)
        step = root.dataset.heroMenu === "away" ? 1 : 0
        lock()
      }
    }

    if (atTop()) {
      step = root.dataset.heroMenu === "away" ? 1 : 0
      lock()
    }
    window.addEventListener("touchstart", onTouchStart, { passive: true })
    window.addEventListener("touchend", onTouchEnd, { passive: true })
    const onTouchCancel = () => {
      touch = null
    }
    window.addEventListener("touchcancel", onTouchCancel, { passive: true })
    window.addEventListener("wheel", onWheel, { passive: true })
    window.addEventListener("keydown", onKey)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      unlock()
      cancelAnimationFrame(raf)
      window.clearTimeout(glideTimer)
      if (forcedOn) forceOpenRef.current(false)
      window.removeEventListener("touchstart", onTouchStart)
      window.removeEventListener("touchend", onTouchEnd)
      window.removeEventListener("touchcancel", onTouchCancel)
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  // A click or a tap anywhere on the opening skips it (2026-11-05, the
  // author's asking: some found the opening long, and the author keeps it as
  // it is for whoever scrolls, but lets anyone step past it). The screen
  // fades to white, as For Mind's own wash does; under the white the doors
  // are opened, Presence put on and For Mind's beat sent to its end, and the
  // page is put where For Mind's beat leaves it (its row filling the screen,
  // NUDGE_PX past its place). Then the white lifts off For Mind, and from
  // there the page scrolls as ever. The beats are finished before the page is
  // moved, so neither the hold nor the fence (see holdScroll) takes the page
  // back to a beat that has not played. Not once For Mind's beat has begun,
  // and not on the way back up, where the hero is a plain screen.
  //
  // It listens on the window, not on the hero: For Mind's section lies over
  // the pinned screen (its −100vh overlap), unseen until its beat, and takes
  // every click there. While the opening is on screen it is the whole screen,
  // so any click counts, but one on a link or a button (the top menu, when it
  // is down) is left to do what it does.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let busy = false
    let veil: HTMLDivElement | null = null
    const timers: number[] = []
    const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms))

    const jump = () => {
      openDoorsRef.current()
      finish("presence")
      const at = el.getBoundingClientRect().top + window.scrollY + mindAt(stickyRef.current) + NUDGE_PX
      window.scrollTo({ top: at, behavior: "instant" })
    }

    const run = () => {
      if (busy || heroUp.on) return
      const past = -el.getBoundingClientRect().top
      if (past >= mindAt(stickyRef.current) || mindRef.current() > 0) return
      if (reduce.matches) return jump()
      busy = true
      veil = document.createElement("div")
      veil.setAttribute("aria-hidden", "true")
      veil.style.cssText =
        `position:fixed;inset:0;background:#202020;z-index:60;pointer-events:none;opacity:0;` +
        `transition:opacity ${SKIP_IN_MS}ms cubic-bezier(.45,0,.55,1)`
      document.body.appendChild(veil)
      // Once the veil is laid, in the next frame, it fades in.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (veil) veil.style.opacity = "1"
        }),
      )
      later(SKIP_IN_MS + SKIP_HOLD_MS, () => {
        jump()
        if (!veil) return
        veil.style.transition = `opacity ${SKIP_OUT_MS}ms cubic-bezier(.45,0,.55,1)`
        veil.style.opacity = "0"
        later(SKIP_OUT_MS + 50, () => {
          veil?.remove()
          veil = null
          busy = false
        })
      })
    }
    const skip = (e: MouseEvent) => {
      if (e.button !== 0) return
      // Not on a phone, where the opening goes in steps and a tap moves it one
      // step on (2026-11-23): a tap there used to throw the page past
      // Presence to For Mind.
      if (stepsDevice()) return
      if (e.target instanceof Element && e.target.closest("a, button, input, textarea, select")) return
      run()
    }
    // The doors' player skips the same way when their frames do not come
    // (see `giveUp`).
    skipRef.current = run
    window.addEventListener("click", skip)
    return () => {
      skipRef.current = () => {}
      window.removeEventListener("click", skip)
      timers.forEach((t) => window.clearTimeout(t))
      veil?.remove()
    }
  }, [])

  // The first frame is what the hero shows until the wheel turns, so the page
  // asks for it with the document rather than once the script has run: the
  // phone's on a narrow screen, the whole one on any other (the two <link>s
  // rendered below, hoisted into the head by React, each with its `media`).

  // The one thing still driven by the scroll: the settle into the pin.
  useEffect(() => {
    const onScroll = () => {
      const el = containerRef.current
      if (!el) return
      // Distance still to travel before the sticky child pins, normalised.
      setArrive(clamp01(el.getBoundingClientRect().top / (el.offsetTop || 1)))
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    // Recompute when the measurements themselves change, not just on scroll:
    // a resize/rotation alters both terms, and a tab that loaded in the
    // background only gets a real viewport once it becomes visible.
    window.addEventListener("resize", onScroll)
    window.addEventListener("pageshow", onScroll)
    document.addEventListener("visibilitychange", onScroll)
    onScroll()
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      window.removeEventListener("pageshow", onScroll)
      document.removeEventListener("visibilitychange", onScroll)
    }
  }, [])

  // One scale for the whole composition, taken from the sculpture's own
  // arrival, 0.65 → 1, written by Presence's player. The halo is sized in
  // multiples of this height, so the field and the sculpture grow together
  // however differently the two of them light up.
  const presenceH = `calc(${PRESENCE_VH}vh * var(--presence-scale, 0.65))`


  // Content lags on the way in, cubed so its velocity relative to the page
  // reaches zero exactly at the pin. On the way out it lifts as it washes to
  // white, played with the wash (`--exit-lift`).
  const entryShift = ENTRY_SETTLE_PX * Math.pow(arrive, 3)

  return (
    // Container height = 1 sticky screen + the places of the beats past the
    // pin, the last of which is where the pin lets go (see SCROLL_VH).
    <div
      ref={containerRef}
      style={{ height: `calc(${100 + SCROLL_VH}vh + ${SCROLL_PX}px)`, position: "relative" }}
    >
      <link rel="preload" as="image" href={PHONE_FRAME_URLS[0]} media={PHONE_MEDIA} fetchPriority="high" />
      <link
        rel="preload"
        as="image"
        href={FRAME_URLS[0]}
        media={`not all and ${PHONE_MEDIA}`}
        fetchPriority="high"
      />
      {/* Sticky viewport */}
      <div
        ref={stickyRef}
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          width: "100%",
          overflow: "hidden",
          background: "#202020",
        }}
      >
        {/* Everything that moves, shifted as one so the section eases into the
            pin and out of it instead of snapping between scrolling and held. */}
        <div
          ref={stageRef}
          style={{
            position: "absolute",
            top: -OVERSCAN_PX,
            bottom: -OVERSCAN_PX,
            left: 0,
            right: 0,
            transform: `translateY(calc(${entryShift}px + var(--exit-lift, 0px)))`,
            willChange: "transform",
          }}
        >
          {/* Canvas - doors frames */}
          <canvas
            ref={canvasRef}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
            }}
          />

          {/* Presence: the sculpture, the line beneath it, and the field
              radiating from the pair — all three on one centre. Behind the
              doors since 2026-11-16: clipped to the opening between them,
              which the doors' player writes with every frame. */}
          <div
            ref={presenceLayerRef}
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
              zIndex: 2,
              clipPath: "inset(0 50% 0 50%)",
              WebkitClipPath: "inset(0 50% 0 50%)",
            }}
          >
            <div
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {/* The rings grow far past the sculpture, so they are given a box
                  of their own, centred on it and out of the flow. The sculpture
                  is then positioned in turn: a positioned box paints over a
                  static one whatever the order between them, and without this
                  the field would rise in front of the sculpture rather than
                  behind it. */}
              <div
                ref={haloRef}
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: `calc(${presenceH} * ${HALO_BOX_W} * var(--presence-halo-k, 1))`,
                  height: `calc(${presenceH} * ${HALO_BOX_H} * var(--presence-halo-k, 1))`,
                  transform: "translate(-50%, -50%)",
                  opacity: 0,
                }}
              >
                <RadiantRings
                  cx={0}
                  cy={0}
                  rx={HALO_RX}
                  ry={HALO_RY}
                  viewBox={HALO_VIEW_BOX}
                  strokeWidth={HALO_STROKE}
                  rings={HALO_RINGS}
                  peak={HALO_PEAK}
                  reach={HALO_REACH}
                  growth={HALO_GROWTH}
                  paused={!haloLive}
                />
              </div>
              <Image
                ref={sculptureRef}
                src="/presence.webp"
                alt="Presence sculpture"
                width={220}
                height={440}
                className="presence-img"
                style={{
                  position: "relative",
                  display: "block",
                  opacity: 0,
                  height: `calc(${presenceH} * ${PRESENCE_SIZE} * var(--presence-sculpture-k, 1))`,
                  marginTop: `calc(${presenceH} * ${+(1 - PRESENCE_SIZE).toFixed(4)})`,
                  width: "auto",
                  objectFit: "contain",
                }}
                priority
              />

              {/* The line the sculpture is given. It keeps its own fade — the
                  last of the three — but it is laid out with the sculpture, so
                  the ring is drawn round both and neither can drift out from
                  under it. */}
              <div
                ref={captionRef}
                style={{
                  position: "relative",
                  marginTop: `calc(${presenceH} * ${PRESENCE_ROOM})`,
                  opacity: 0,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                  // A line's advance width carries the letter-spacing after its
                  // last glyph, which would leave the type half of that left of
                  // the centre line. Widening the box by the whole of it on the
                  // right puts both lines back on centre.
                  marginRight: "-0.2em",
                  fontFamily: "'Julius Sans One', sans-serif",
                  fontSize: "clamp(11px, 2vw, 20px)",
                  letterSpacing: "0.2em",
                  lineHeight: 1.8,
                  color: "#888",
                  fontWeight: 400,
                  textTransform: "uppercase",
                }}
              >
                We Give Form
                <br />
                To Presence
              </div>
            </div>
          </div>

          {/* The wash. It covers everything the section draws — the doors as
              well as the composition — so what leaves the screen is one white
              field rather than a sculpture fading off a dark ground. It sits
              inside the moving layer, which is overscanned past the viewport
              on both edges, so no strip of #202020 can show under it. Its
              strength is written by For Mind's player. */}
          {/* #202020 since 2026-11-21, the homepage's ground (the author's
              asking): the hero now washes into the dark For Mind stands on. */}
          <div
            ref={washRef}
            style={{
              position: "absolute",
              inset: 0,
              background: "#202020",
              opacity: 0,
              pointerEvents: "none",
              zIndex: 4,
            }}
          />
        </div>

        {/* Text 1, where the top menu was (2026-11-16, the author's asking):
            it comes as the first scroll down sends the menu away, and goes as
            the doors part. The outer box follows the menu (`heroMenu`, set by
            RevealOnScrollUp), the inner one the doors (their player writes its
            opacity). Centred in the menu's band, MENU_BAND_PX tall. */}
        <div
          ref={text1OutRef}
          className="hero-t1"
          style={{
            position: "absolute",
            // 50px lower than the menu's band (2026-11-16, the author's asking).
            top: T1_DOWN_PX,
            left: 0,
            right: 0,
            height: MENU_BAND_PX,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 3,
          }}
        >
          <div ref={text1DoorsRef} style={{ paddingLeft: "0.2em", whiteSpace: "nowrap" }}>
            <span
              style={{
                fontFamily: "'Julius Sans One', sans-serif",
                fontSize: "clamp(11px, 2vw, 20px)",
                letterSpacing: "0.2em",
                color: "#888",
                fontWeight: 400,
                textTransform: "uppercase",
              }}
            >
              We Open The Doors Of Perception
            </span>
          </div>
        </div>
        <style>{`
          .hero-t1 { opacity: 0; transition: opacity 0.6s ease; }
          html[data-hero-menu="away"] .hero-t1 { opacity: 1; transition: opacity 0.9s ease 0.25s; }
        `}</style>
      </div>
    </div>
  )
}

/**
 * FROZEN COPY (2026-11-29). Part of the homepage with the doors (the handles,
 * Presence, For Mind coming up), kept whole, top to foot, at /homepage-vechi
 * (`app/homepage-vechi/page.tsx`) when "the ground" (`components/terra-hero.tsx`)
 * became the homepage's opening. The author's asking: keep the old homepage,
 * its Making animations included, because the live homepage's sections are
 * going to change. Copied from `lib/played-beat.ts` as it stood that day; its imports point to the other copies
 * in this folder. For the live homepage, edit the file in `components/` or
 * `lib/`, never this one.
 */

/**
 * A beat played at its own pace, rather than scrolled.
 *
 * The homepage's opening is a few pictures, and the scroll moves from one to
 * the next: each move is played in its own time, whatever the hand does,
 * while the page is held (`holdScroll` in `components/hero-animation.tsx`).
 * The author asked for it a beat at a time on 2026-10-02: the doors, then
 * Presence, then For Mind.
 *
 * A beat stands at a place on the page. It plays forward once the page is
 * past that place and backward once it is back before it, from wherever it
 * stood, at the same pace both ways. `on` says which side of its place the
 * page is; it is read again on every scroll. `paint` is given the time into
 * the beat, 0 → `length` seconds, and writes the styles itself, outside
 * React: a beat changes every frame for a couple of seconds, and nothing else
 * on the page needs to hear of it.
 *
 * The doors keep their own player, because they also wait on their frames
 * being decoded. This is the same loop without that.
 */

/**
 * How far the scroll that starts a beat moves the page past the beat's place:
 * an arrow key's step. Where it moves the page, nothing on the screen follows
 * the scroll, so the move is never seen.
 */
export const NUDGE_PX = 40

/**
 * The way back up (2026-10-27, the author's asking). While `on`, the hero is
 * laid out as a plain screen standing directly above For Mind, its doors shut,
 * and the page scrolls through it as through any other: no pin, no beat
 * plays, nothing is held. It is set by the hero on a scroll up from For Mind
 * and cleared once the page is back at the pin (`components/hero-animation.tsx`).
 */
export const heroUp = { on: false }

/**
 * Whether the hero's doors are fully shut, with Presence off (2026-11-03, the
 * author's asking). The homepage's top menu comes down on a scroll up at the
 * top of the page, but not while the doors are still closing after a scroll
 * up from text 1 or Presence: first the doors close, and only a scroll up
 * after that brings the menu (`components/reveal-on-scroll-up.tsx`). Set by
 * the hero (`components/hero-animation.tsx`); shut by default, as the page
 * opens.
 */
export const heroDoors = {
  shut: () => true,
  /**
   * The doors come ajar and close again, held ajar `holdS` seconds
   * (2026-11-10, the author's asking: a hint to scroll without words, played
   * by `ScrollHint`). Only while the doors are shut and still; it never moves
   * the doors' own state, so nothing that waits on them sees it. Set by the
   * hero; until then, and when it cannot play, it does nothing and says so
   * (false).
   */
  breathe: (_holdS?: number): boolean => false,
}

/**
 * Sent on the window by the bottom menu's logo just before it scrolls the page
 * back to the top, so the hero can be laid out for the way up first (see
 * `toTop` in `components/hero-animation.tsx`).
 */
export const TO_TOP_EVENT = "pandov:to-top"

/**
 * A computer: a pointer that hovers and points finely, a mouse or a trackpad
 * rather than a finger (the gold ring's test, public/pandov-fx.js).
 */
export const COMPUTER_POINTER = "(hover: hover) and (pointer: fine)"

/**
 * Whether the homepage's opening goes in steps (2026-11-23, the author's
 * asking, after it stuttered on some phones: it skipped Presence, or seemed to
 * stick). On a phone or a tablet, a finger rather than a mouse, and not where
 * the device asks for less motion: the page does not scroll at all while the
 * opening plays, and each swipe up (or a tap) moves it one step — the menu
 * goes and text 1 comes; the handles turn, the doors open and Presence comes
 * through them; For Mind comes up from below and the page is the reader's.
 * Played by `HeroAnimation` (components/hero-animation.tsx).
 */
export function stepsDevice(): boolean {
  if (typeof window === "undefined") return false
  return !window.matchMedia(COMPUTER_POINTER).matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** Whether the opening's steps hold the page now (the page cannot scroll). Set by the hero. */
export const heroSteps = { locked: false }

/**
 * Sent by the hero's steps with `detail` true or false: the top menu down, or
 * away with text 1 in its place. `RevealOnScrollUp` does it, as it does for a
 * hand; while the steps hold the page it leaves the hand to them.
 */
export const HERO_MENU_EVENT = "pandov:hero-menu"

/** easeInOutCubic. */
export function ease(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/** Linear 0 → 1 across [from, to], flat outside it, and 0 for a non-finite value. */
export function ramp(v: number, from: number, to: number): number {
  const r = to <= from ? (v >= to ? 1 : 0) : (v - from) / (to - from)
  return Number.isFinite(r) ? Math.max(0, Math.min(1, r)) : 0
}

export type PlayedBeat = {
  /** How far it has played, 0 → 1. */
  done: () => number
  dispose: () => void
}

/**
 * Every beat on the page by its name, so that one place can send a beat back
 * to its start at once. For Mind's is played by two players, the hero's wash
 * and the row's rise, under one name.
 */
const beats = new Map<string, Set<() => void>>()

/**
 * Sends the beats of that name straight back to their start, without playing
 * them backward (2026-10-02, the author's asking).
 *
 * Played backward one at a time, as a single turn of the wheel up plays one,
 * a beat is the way back. But a scroll back up past several beats set all of
 * them playing backward together, each at its own pace. For Mind's wash comes
 * first going forward, so it comes last going back: the screen stayed white
 * for some two seconds before anything else could be seen. Back at the top of
 * the page that read as the handles still loading. So the hero
 * (`components/hero-animation.tsx`) sends a beat back to its start once the
 * page is back before an earlier beat's place too, and sends all of them back
 * once the page is above the pin.
 */
export function rewind(name: string): void {
  beats.get(name)?.forEach((snap) => snap())
}

/** Every beat's way of being sent to its end at once, by its name (see `finish`). */
const ends = new Map<string, Set<() => void>>()

/**
 * Sends the beats of that name straight to their end, without playing them
 * (2026-11-05, the author's asking: a click or a tap on the opening skips it,
 * and For Mind is there at once; see `skip` in `components/hero-animation.tsx`).
 * Only ever asked of a beat whose place the page is about to be past, or it
 * would play back on the next scroll.
 */
export function finish(name: string): void {
  ends.get(name)?.forEach((end) => end())
}

/** Every beat's way of being hurried, by its name (see `hurry`). */
const hurries = new Map<string, Set<(k: number) => void>>()

/**
 * Plays the beats of that name backward `k` times as fast, until they are
 * back at their start (2026-10-28, the author's asking: a scroll up from
 * inside the hero takes Presence off quickly, and then the doors close by
 * their own frames). Going forward is never hurried.
 */
export function hurry(name: string, k: number): void {
  hurries.get(name)?.forEach((set) => set(k))
}

export function playBeat(
  length: number,
  on: () => boolean,
  paint: (t: number) => void,
  ...names: string[]
): PlayedBeat {
  let t = 0
  let going = false
  let primed = false
  let raf = 0
  let last = 0
  // How fast it plays backward; 1 but while hurried (see `hurry`).
  let rate = 1

  const moving = () => (going ? t < length : t > 0)

  const tick = (now: number) => {
    raf = 0
    // Held to a twentieth of a second, so a tab coming back from the
    // background carries on where it was rather than leaping to the end.
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60
    last = now
    t = going ? Math.min(length, t + dt) : Math.max(0, t - dt * rate)
    if (going || t === 0) rate = 1
    paint(t)
    if (moving()) raf = requestAnimationFrame(tick)
  }

  const measure = () => {
    going = on()
    if (!primed) {
      // A page that opens past the beat, restored or followed from a link,
      // finds it already played rather than playing it out of sight.
      primed = true
      t = going ? length : 0
      paint(t)
    }
    if (!raf && moving()) {
      last = 0
      raf = requestAnimationFrame(tick)
    }
  }

  // Back to the start at once. Only ever asked of a beat that is off: one
  // that is on would start forward again on the next scroll.
  const snap = () => {
    if (t === 0 && !raf) return
    cancelAnimationFrame(raf)
    raf = 0
    t = 0
    rate = 1
    paint(0)
  }
  const quicken = (k: number) => {
    rate = Math.max(1, k)
  }
  // To its end at once (see `finish`).
  const end = () => {
    cancelAnimationFrame(raf)
    raf = 0
    t = length
    going = true
    rate = 1
    paint(length)
  }
  for (const name of names) {
    if (!ends.has(name)) ends.set(name, new Set())
    ends.get(name)!.add(end)
    if (!beats.has(name)) beats.set(name, new Set())
    beats.get(name)!.add(snap)
    if (!hurries.has(name)) hurries.set(name, new Set())
    hurries.get(name)!.add(quicken)
  }

  measure()
  window.addEventListener("scroll", measure, { passive: true })
  window.addEventListener("resize", measure)
  window.addEventListener("pageshow", measure)
  return {
    done: () => t / length,
    dispose: () => {
      cancelAnimationFrame(raf)
      for (const name of names) {
        beats.get(name)?.delete(snap)
        ends.get(name)?.delete(end)
        hurries.get(name)?.delete(quicken)
      }
      window.removeEventListener("scroll", measure)
      window.removeEventListener("resize", measure)
      window.removeEventListener("pageshow", measure)
    },
  }
}

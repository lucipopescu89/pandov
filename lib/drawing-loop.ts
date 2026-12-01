/**
 * The drawing on the found wood, alive (2026-12-01, the author's asking: "in a
 * loop, appearing and disappearing elegantly and constantly, the lines at
 * random"), on the homepage (`space-lamp.tsx` on a computer, `home-found.tsx`
 * on a phone) and on the Making page (`making-scroll.tsx`). Until then it was
 * drawn and drawn back with the scroll.
 *
 * Played by time, not by the scroll, while the picture is seen (`setActive`).
 * When it begins, the knot's circle (the form's centre of interest, the
 * `<circle>`) is drawn first, over `CIRCLE_MS`, and stays. The lines follow
 * from `LEAD_MS`, each on its own and at random: drawn along its path
 * (`DRAW_MS`), standing a while (`HOLD_MS`), then leaving the way it was
 * drawn, its start running after its end (`ERASE_MS`), and waiting
 * (`WAIT_MS`) before it comes again. Every move is eased. Stopped (the picture
 * gone), all is cleared, so the next time it begins again with the circle.
 * With "reduce motion" asked for, the drawing simply stands whole.
 *
 * A stroke is shown from `s` to `e` of its length (0–1, `pathLength="1"`)
 * by its dash and offset: `stroke-dasharray: (e − s) 2`, offset `−s`. A line
 * drawn as an outline (out along one side, back along the other) is revealed
 * through a mask stroked along that outline, whose first `reach` (0.52)
 * covers the whole line, so its `s` and `e` are scaled by it. A stroke of no
 * length is hidden: a round cap would draw a dot.
 */

const CIRCLE_MS = 1800
const LEAD_MS = 900
const DRAW_MS = [2200, 3600]
const HOLD_MS = [1500, 4200]
const ERASE_MS = [1800, 3000]
const WAIT_MS = [1200, 5500]
/** The lines' first start, after `LEAD_MS`: spread so they do not all come at once. */
const FIRST_MS = [0, 3800]

export type DrawingLoop = { setActive: (on: boolean) => void; destroy: () => void }

type Stroke = { el: SVGElement; reach: number; written: string }
type Line = Stroke & { phase: 0 | 1 | 2 | 3; t0: number; dur: number }

const rand = (r: number[]) => r[0] + Math.random() * (r[1] - r[0])
const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x))
  return c * c * (3 - 2 * c)
}

function write(k: Stroke, s: number, e: number) {
  const len = Math.max(0, e - s) * k.reach
  const key = len < 0.0005 ? "-" : `${len.toFixed(4)} ${(-s * k.reach).toFixed(4)}`
  if (key === k.written) return
  k.written = key
  if (key === "-") {
    k.el.setAttribute("visibility", "hidden")
    return
  }
  k.el.setAttribute("visibility", "visible")
  k.el.setAttribute("stroke-dasharray", `${len.toFixed(4)} 2`)
  k.el.setAttribute("stroke-dashoffset", (-s * k.reach).toFixed(4))
}

/**
 * `traces`: the strokes to play, the circle among them; `reachOf`: how much
 * of a stroke's length covers it (1 for the circle, 0.52 for an outline's mask).
 */
export function drawingLoop(traces: SVGElement[], reachOf: (el: SVGElement) => number): DrawingLoop {
  const isCircle = (el: SVGElement) => el.tagName.toLowerCase() === "circle"
  const anchors: Stroke[] = traces.filter(isCircle).map((el) => ({ el, reach: reachOf(el), written: "" }))
  const lines: Line[] = traces
    .filter((el) => !isCircle(el))
    .map((el) => ({ el, reach: reachOf(el), written: "", phase: 0, t0: 0, dur: 0 }))
  const still = typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null
  let active = false
  let start = 0
  let raf = 0

  const clear = () => {
    for (const k of anchors) write(k, 0, 0)
    for (const l of lines) write(l, 0, 0)
  }

  const tick = (now: number) => {
    raf = 0
    if (!active) return
    const c = smooth((now - start) / CIRCLE_MS)
    for (const k of anchors) write(k, 0, c)
    for (const l of lines) {
      // Move the line on through as many turns as the time asks (a hidden tab comes back mid-turn).
      for (let guard = 0; guard < 4 && now >= l.t0 + l.dur; guard++) {
        const t = l.t0 + l.dur
        if (l.phase === 0) {
          l.phase = 1
          l.dur = rand(DRAW_MS)
        } else if (l.phase === 1) {
          l.phase = 2
          l.dur = rand(HOLD_MS)
        } else if (l.phase === 2) {
          l.phase = 3
          l.dur = rand(ERASE_MS)
        } else {
          l.phase = 0
          l.dur = rand(WAIT_MS)
        }
        l.t0 = t
      }
      const q = smooth((now - l.t0) / l.dur)
      if (l.phase === 0) write(l, 0, 0)
      else if (l.phase === 1) write(l, 0, q)
      else if (l.phase === 2) write(l, 0, 1)
      else write(l, q, 1)
    }
    raf = requestAnimationFrame(tick)
  }

  const setActive = (on: boolean) => {
    if (on === active) return
    active = on
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    if (!on) {
      clear()
      return
    }
    if (still?.matches) {
      for (const k of anchors) write(k, 0, 1)
      for (const l of lines) write(l, 0, 1)
      return
    }
    start = performance.now()
    for (const l of lines) {
      l.phase = 0
      l.t0 = start
      l.dur = LEAD_MS + rand(FIRST_MS)
    }
    raf = requestAnimationFrame(tick)
  }

  clear()
  return {
    setActive,
    destroy: () => {
      active = false
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    },
  }
}

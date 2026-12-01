"use client"

import { useEffect, useRef } from "react"
import { MAKING_FOUND } from "@/lib/making-words"
import { FOUND_DRAWING_AT, foundDrawingHtml, loopReach } from "@/lib/found-drawing"
import { drawingLoop } from "@/lib/drawing-loop"
import { MakingPassage, MAKING_PASSAGE_CSS } from "@/components/making-passage"

/**
 * Making's second passage on the homepage, **on a phone** (2026-12-01): the
 * found wood (the Making page's first picture, `found-wood-plate.avif`, the
 * author's Found_RawWood.jpg) with its drawing, and the words "Others begin
 * with discovery. …" (`MAKING_FOUND`) closing on "→ Explore", after the lamp,
 * flowing with the page.
 *
 * On a computer this section is not shown: since the same afternoon (the
 * author's asking) the found wood and its words come into the lamp's own
 * scene, held with the title "Making", the first passage fading out and this
 * one in (`space-lamp.tsx`). A phone keeps the simpler flow: the lamp's words
 * under the lamp, and this after it.
 *
 * Framed as the lamp's daylight picture is on a phone (the author's asking:
 * the same frame as the pictures above it): 64% of the width, a little right
 * of the middle, as tall as the lamp's frame, the plate's middle (x 380–1540
 * of 1920, the branch and the knot) cut to fit; the words over it. They come
 * in as the rows do (`ENTRY`). The drawing lives on (`lib/drawing-loop.ts`):
 * the circle first, then the lines coming and going at random, while the
 * picture is seen.
 */

/** The plate, its units, and the part of it the frame is cut from. */
const PLATE = { w: 1920, h: 1190 }
const VIEW = { x: 380, w: 1160 }
const PLATE_SRC = "/images/making/found-wood-plate.avif?v=2"
/** The picture's strength, as the rows' (`CATEGORY_IMAGE_OPACITY`). */
const PIC_OPACITY = 0.85
/** The way in, as the rows' (`STANDALONE_FROM`, `STANDALONE_TO`). */
const ENTRY = [0.92, 0.5]
/** The lamp's frame on a phone: 64vw wide, its height `45.833 / 37.5` of that (`space-lamp.tsx`). */
const PHONE_W = 64
const PHONE_H = +((PHONE_W * 45.833) / 37.5).toFixed(3)

const CSS = `
.hf{display:none}
@media (max-width:767px){
  .hf{display:block;padding-bottom:var(--sec-gap, 14vh);overflow-x:clip}
  .hf-words{opacity:0;will-change:opacity}
  .hf-words .mp{margin-top:0}
  .hf-pic{display:block;width:${PHONE_W}vw;height:${PHONE_H}vw;margin:28px 0 0 18vw;opacity:0;will-change:opacity}
  .hf-pic svg{display:block;width:100%;height:100%}
  .hf-explore{display:inline-flex;margin-top:26px;text-decoration:none}
  .hf-explore .row-explore{margin-top:0}
}
`

const clamp01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0)
const ease = (e: number) => (e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2)

export function HomeFound() {
  const wordsRef = useRef<HTMLDivElement>(null)
  const picRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    const words = wordsRef.current
    const pic = picRef.current
    if (!words || !pic) return
    const loop = drawingLoop(Array.from(pic.querySelectorAll<SVGElement>("[data-loop]")), loopReach)
    const phoneMq = matchMedia("(max-width: 767px)")

    let raf = 0
    let on = false
    const paint = () => {
      raf = 0
      if (!phoneMq.matches) {
        if (on) loop.setActive((on = false))
        return
      }
      const vh = window.innerHeight
      const r = pic.getBoundingClientRect()
      const e = ease(clamp01((ENTRY[0] * vh - r.top) / ((ENTRY[0] - ENTRY[1]) * vh)))
      words.style.opacity = e.toFixed(3)
      pic.style.opacity = (PIC_OPACITY * e).toFixed(3)
      // Alive while it is seen: from well in, until it has nearly gone off the top.
      const seen = on ? e > 0.02 && r.bottom > 0 : e > 0.4 && r.bottom > vh * 0.15
      if (seen !== on) loop.setActive((on = seen))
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
      loop.destroy()
    }
  }, [])

  return (
    <section className="hf" aria-label="Making: discovery">
      <style>{CSS}</style>
      <style>{MAKING_PASSAGE_CSS}</style>
      <div ref={wordsRef} className="hf-words row-words">
        <MakingPassage paragraphs={MAKING_FOUND} />
        <a href="/making" className="hf-explore">
          <span className="row-explore">&rarr; Explore</span>
        </a>
      </div>
      <a ref={picRef} href="/making" className="hf-pic" aria-label="Making">
        <svg
          viewBox={`${VIEW.x} 0 ${VIEW.w} ${PLATE.h}`}
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="A weathered branch standing in a bare autumn wood, a drawing on it"
        >
          <image href={PLATE_SRC} x={0} y={0} width={PLATE.w} height={PLATE.h} preserveAspectRatio="none" />
          <FoundDrawing id="hf-tr" />
        </svg>
      </a>
    </section>
  )
}

/** The drawing, placed on the plate as the Making page places it. */
export function FoundDrawing({ id }: { id: string }) {
  return (
    <g transform={`translate(${FOUND_DRAWING_AT.x} ${FOUND_DRAWING_AT.y})`} fill="none" dangerouslySetInnerHTML={{ __html: foundDrawingHtml(id) }} />
  )
}

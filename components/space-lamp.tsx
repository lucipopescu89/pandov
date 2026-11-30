"use client"

import { useEffect, useRef } from "react"
import { MAKING_LINES } from "@/lib/making-words"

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
 *     author on 2026-11-30, a faint edge showing, as `heavy-on-v2-*`). Scrolled back
 *     above that point it goes out again.
 *  4. Then, Making's words gone on up, two of the models the piece was drawn
 *     through turn beside it, played by the scroll, faint: 1_Model further
 *     left, 3_Model nearer the lamp (the Making page's frames,
 *     `public/images/making/heavy/`), standing on the lamp's base line at
 *     exactly its height, head to foot, and mirrored (2026-11-30), so that
 *     as they turn they come round to face the lamp. Then the lamp lets go and goes up with the page; the dark wood
 *     follows (`MakingSection woodOnly`).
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
const M1_X = M3_X - 11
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
/** The daylight picture's strength before and once the light has gone out. */
const REAL_FIRST = 0.85
const REAL_LAST = 0.1
/** Scroll, in screens: from the lamp's pin to the bulb (where Making's words are placed), and the room after it. */
const TO_LIGHT = 1.25
const ROOM = 2.8
const PHONE_TO_LIGHT = 0.7
/** The models' turns after the bulb, in screens of scroll: [start, length], and their strength. */
// Both wait for Making's words to be well up the screen (2026-11-30): beside
// the lamp now, 1_Model would otherwise stand under the words' lines.
const M1_TURN = [0.5, 0.9]
const M3_TURN = [0.35, 0.9]
const PHONE_M3_TURN = [0, 0.6]
/** Fainter since 2026-11-30 (the author's asking; 0.3 and 0.45 before). */
const M1_OPACITY = 0.2
const M3_OPACITY = 0.3
const FRAMES = 28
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
.sl{padding-bottom:calc(var(--sec-gap, 20vh) - max(0px, ${F} * ${LIT_FOOT} - (${F} - ${V}) * ${1 - CROP_TOP}))}
.sl-pin{position:sticky;top:calc(50vh - ${V} / 2);height:${V};z-index:1;overflow:clip;background:#202020}
.sl-frame{position:absolute;top:calc((${V} - ${F}) * ${CROP_TOP});left:calc(50% - ${CUT_X} * ${U});width:calc(${FRAME_W} * ${U});height:${F};display:block;cursor:pointer}
.sl-cut{position:absolute;top:0;left:calc(${CUT_X} * ${U});width:min(50vw, calc(50 * ${U}));height:100%;overflow:hidden}
.sl-real{display:block;width:calc(50 * ${U});height:100%;max-width:none;opacity:${REAL_FIRST};will-change:opacity}
/* The lit picture over the page's colour with lighten, as the rows' pictures (categories-section.tsx): its dark is the page's, exactly. */
.sl-on{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .3s ease-in;mix-blend-mode:lighten}
.sl.lit .sl-on{opacity:1;transition:opacity .12s ease-out}
.sl-m{position:absolute;top:calc(${MODEL_TOP} * ${U});height:calc(${MODEL_H} * ${U});width:calc(${MODEL_W} * ${U});opacity:0;pointer-events:none;transform:scaleX(-1)}
.sl-m1{left:calc(${+(M1_X - MODEL_W / 2).toFixed(3)} * ${U})}
.sl-m3{left:calc(${+(M3_X - MODEL_W / 2).toFixed(3)} * ${U})}
.sl-making{position:absolute;left:0;top:calc(var(--sl-pad) + ${V} / 2 + ${TO_LIGHT * 100}vh);transform:translateY(-50%);z-index:2}
.sl-lines{margin:22px 0 0;font-family:var(--font-text),sans-serif;font-weight:400;font-size:12px;line-height:2;letter-spacing:.04em;color:#888}
@media (max-width:767px){
  .sl{--u:${PHONE_U}vw}
  .sl-space{position:static;transform:none;padding-bottom:28px}
  .sl-track{height:calc(${V} + ${PHONE_TO_LIGHT * 100}vh)}
  .sl-pin{top:${PHONE_PIN_TOP}px}
  .sl-frame{left:calc(${PHONE_CUT_LEFT}vw - ${CUT_X} * ${U})}
  .sl-cut{width:calc(${CUT_W} * ${U})}
  .sl-m1{display:none}
  .sl-making{position:static;transform:none;margin-top:24px}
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

  useEffect(() => {
    const root = rootRef.current
    const track = trackRef.current
    const pin = pinRef.current
    const real = realRef.current
    const words = wordsRef.current
    const c1 = m1Ref.current
    const c3 = m3Ref.current
    if (!root || !track || !pin || !real || !words || !c1 || !c3) return

    const spaceWords = root.querySelector<HTMLElement>(".sl-space")
    const phoneMq = matchMedia("(max-width: 767px)")
    type Model = { canvas: HTMLCanvasElement; n: number; frames: (HTMLImageElement | null)[]; shown: number; want: number }
    const models: Model[] = [
      { canvas: c1, n: 1, frames: [], shown: -1, want: 0 },
      { canvas: c3, n: 3, frames: [], shown: -1, want: 0 },
    ]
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

    // The frames, once the section is near: the first of each, then the rest.
    const load = () => {
      const size = phoneMq.matches ? 540 : 800
      if (loadedFor === size) return
      loadedFor = size
      for (const m of models) {
        if (phoneMq.matches && m.n === 1) continue
        m.frames = new Array(FRAMES).fill(null)
        m.shown = -1
        for (let i = 0; i < FRAMES; i++) {
          const img = new Image()
          img.decoding = "async"
          img.onload = () => {
            if (loadedFor !== size) return
            m.frames[i] = img
            if (i === m.want) draw(m)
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
      const light = phone ? wr.top - tr.top - f - 24 : pinTop - vh / 2 + (wr.top + wr.height / 2 - tr.top)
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
      real.style.opacity = on ? "0" : ((REAL_FIRST - (REAL_FIRST - REAL_LAST) * dim) * entry).toFixed(3)
      if (on !== lit) {
        lit = on
        root.classList.toggle("lit", on)
      }
      const a = (s - light) / vh
      const turns = phone ? [null, PHONE_M3_TURN] : [M1_TURN, M3_TURN]
      models.forEach((m, k) => {
        const t = turns[k]
        if (!t) return
        const p = clamp01((a - t[0]) / t[1])
        const o = a > t[0] ? (k ? M3_OPACITY : M1_OPACITY) * smooth(clamp01(p * 4)) : 0
        m.canvas.style.opacity = o.toFixed(3)
        m.want = Math.round(p * (FRAMES - 1))
        draw(m)
      })
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    paint()
    window.addEventListener("scroll", kick, { passive: true })
    window.addEventListener("resize", kick)
    window.addEventListener("pageshow", kick)
    const onMq = () => {
      load()
      kick()
    }
    phoneMq.addEventListener("change", onMq)
    return () => {
      io.disconnect()
      window.removeEventListener("scroll", kick)
      window.removeEventListener("resize", kick)
      window.removeEventListener("pageshow", kick)
      phoneMq.removeEventListener("change", onMq)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section ref={rootRef} className="sl" aria-label="For Space">
      <style>{CSS}</style>
      <div className="sl-space row-words">
        <a href="/space" className="row-head">
          <span className="row-title">For Space</span>
          <span className="row-explore">&rarr; Explore</span>
        </a>
      </div>
      <div ref={trackRef} className="sl-track">
        <div ref={pinRef} className="sl-pin">
          <a href="/space" aria-label="For Space" className="sl-frame">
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
              src="/images/home/heavy-on-v2-2400.avif"
              srcSet="/images/home/heavy-on-v2-1200.avif 1200w, /images/home/heavy-on-v2-2400.avif 2400w"
              sizes="(max-width: 767px) 107vw, 84vw"
              alt=""
              width={2400}
              height={1760}
              decoding="async"
            />
            <canvas ref={m1Ref} className="sl-m sl-m1" aria-hidden />
            <canvas ref={m3Ref} className="sl-m sl-m3" aria-hidden />
          </a>
        </div>
      </div>
      <div ref={wordsRef} className="sl-making row-words">
        <a href="/making" className="row-head">
          <span className="row-title">Making</span>
          <span className="row-explore">&rarr; Explore</span>
        </a>
        <p className="sl-lines">
          {MAKING_LINES.map((l) => (
            <span key={l} style={{ display: "block" }}>
              {l}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}

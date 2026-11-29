"use client"

import { useEffect, useRef, useState } from "react"
import { SpaceViewer } from "@/components/space-viewer"
import { PhotoLightbox } from "@/components/photo-lightbox"
import { useFinish } from "@/components/space-order"
import type { PendantPhoto } from "@/components/pendant-gallery"
import type { SpaceFinish } from "@/lib/space"
import { u } from "@/lib/canvas-length"
import { JULIUS_MIN, TRACK } from "@/lib/type"

/*
 * The gallery of a piece of Space: the pendants' gallery (`pendant-gallery.tsx`)
 * at the same sizes and with the same ways, and one thing of its own.
 *
 * As on a pendant's page (the author's asking, the evening of 2026-11-22):
 * the piece's photographs are all together, whichever finish is chosen, with
 * one 3D thumbnail after them; choosing a finish in the panel turns the frame
 * to the model, which wears it, and while the model is shown a new finish
 * eases its wood from one to the other. The first version kept a set of
 * photographs to each finish and swapped them; that is gone.
 *
 * Its own: a lamp is to be seen lit, so on the model a switch turns its light
 * on and off.
 *
 * Since 2026-11-25 (the author's asking, for every product page) it also has
 * the pendants' two chevrons at the frame's sides and their swipe on a phone,
 * and a click on a photograph opens it large, as wide as the screen
 * (`photo-lightbox.tsx`), as on a pendant's page;
 * until then that click moved the frame on to the next photograph.
 */

const PHONE_MEDIA = "(max-width: 640px)"

/** The lamp drawn at this share of the size that would fill the frame. */
const MODEL_SIZE = 0.78

/** The frame's proportion, the pendants' 1440 × 1968. */
const FRAME = "30 / 41"
const FADE_MS = 700
const DIM = 0.45
const EDGE = "#8E8982"
const TEXT = "#8E8982"
const GOLD = "#C6A36B"
/** The chevrons, as on a pendant's page (`pendant-gallery.tsx`). */
const ARROW_INK = "#E9E4DC"
const ARROW_DIM = 0.7
const SWIPE_PX = 40

function Chevron({ dir }: { dir: -1 | 1 }) {
  return (
    <svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true">
      <path d={dir < 0 ? "M7 1L1 7L7 13" : "M1 1L7 7L1 13"} stroke="currentColor" strokeWidth="1" strokeLinecap="square" />
    </svg>
  )
}

export function SpaceGallery({
  name,
  photos,
  model,
  modelThumb,
  finishes,
}: {
  name: string
  photos: PendantPhoto[]
  model: string
  modelThumb: string
  finishes: SpaceFinish[]
}) {
  const MODEL = photos.length

  const { picked } = useFinish()
  const finish = finishes[picked.finish]

  const [shown, setShown] = useState(0)
  const [wanted, setWanted] = useState(0)
  const wantedRef = useRef(0)
  const [fetched, setFetched] = useState(() => new Set([0, 1]))
  const loaded = useRef(new Set<number>())
  const [lit, setLit] = useState(false)

  const request = (i: number) => {
    if (i < MODEL) setFetched((prev) => (prev.has(i) ? prev : new Set(prev).add(i)))
  }
  /** The photograph after `i`, round to the first. */
  const after = (i: number) => (i + 1) % MODEL
  const arrive = (i: number) => {
    setShown(i)
    if (i < MODEL) request(after(i))
  }
  const ask = (i: number) => {
    setWanted(i)
    wantedRef.current = i
    if (i === MODEL || loaded.current.has(i)) arrive(i)
    else request(i)
  }
  const onLoad = (i: number) => {
    loaded.current.add(i)
    if (wantedRef.current === i) arrive(i)
  }

  // The chevrons and the swipe: along the thumbnails, the model last, round.
  const ITEMS = MODEL + 1
  const toward = (d: number) => (wantedRef.current + d + ITEMS) % ITEMS
  const step = (d: number) => ask(toward(d))
  const down = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)

  // The photograph opened at full height, or null.
  const [large, setLarge] = useState<number | null>(null)
  // The height clicked in the frame, top 0 to foot 1: the large view opens there.
  const [focusY, setFocusY] = useState(0.5)
  const openLarge = (i: number) => {
    setLarge(i)
    ask(i)
  }

  // A finish chosen turns the frame to the model, as a metal chosen does on a
  // pendant's page. Only the count is watched (see PendantGallery).
  useEffect(() => {
    if (picked.picks) ask(MODEL)
  }, [picked.picks])

  return (
    <div className="sg">
      <div className="sg-thumbs">
        {photos.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            className="sg-thumb"
            aria-label={`Photograph ${i + 1} of ${MODEL}`}
            aria-pressed={wanted === i}
            onClick={() => ask(i)}
            onPointerEnter={() => request(i)}
            onFocus={() => request(i)}
          >
            <img src={photo.thumb} alt="" decoding="async" />
          </button>
        ))}
        <button
          type="button"
          className="sg-thumb sg-thumb-model"
          aria-label={`${name} in three dimensions`}
          aria-pressed={wanted === MODEL}
          onClick={() => ask(MODEL)}
        >
          <img src={modelThumb} alt="" decoding="async" />
          <span aria-hidden="true">3D</span>
        </button>
      </div>

      <div
        className="sg-stage"
        onPointerDown={(e) => {
          // Over a photograph only: over the model a drag turns the lamp.
          if (shown === MODEL || e.pointerType === "mouse") return
          down.current = { x: e.clientX, y: e.clientY }
          swiped.current = false
        }}
        onPointerUp={(e) => {
          const from = down.current
          down.current = null
          if (!from) return
          const dx = e.clientX - from.x
          const dy = e.clientY - from.y
          if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return
          swiped.current = true
          step(dx < 0 ? 1 : -1)
        }}
        onPointerCancel={() => {
          down.current = null
        }}
      >
        {photos.map((photo, i) =>
          fetched.has(i) ? (
            <picture
              key={photo.src}
              className="absolute inset-0 block"
              style={{
                opacity: shown === i ? 1 : 0,
                transition: `opacity ${FADE_MS}ms ease`,
                pointerEvents: shown === i ? "auto" : "none",
              }}
            >
              <source srcSet={photo.phone} media={PHONE_MEDIA} />
              <img
                ref={(img) => {
                  if (img?.complete && img.naturalWidth) loaded.current.add(i)
                }}
                src={photo.src}
                alt={photo.alt}
                decoding="async"
                fetchPriority={i === 0 ? "high" : "low"}
                onLoad={() => onLoad(i)}
                onClick={(e) => {
                  if (swiped.current) {
                    swiped.current = false
                    return
                  }
                  const r = e.currentTarget.getBoundingClientRect()
                  setFocusY(r.height ? (e.clientY - r.top) / r.height : 0.5)
                  openLarge(i)
                }}
                draggable={false}
                style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", cursor: "zoom-in" }}
              />
            </picture>
          ) : null,
        )}
        {shown === MODEL && (
          <>
            <SpaceViewer
              src={model}
              label={`${name}, ${finish.name.toLowerCase()}, in three dimensions — drag to turn it`}
              className="absolute inset-0"
              style={{ width: "100%", height: "100%", cursor: "grab" }}
              size={MODEL_SIZE}
              wood={finish.look}
              lit={lit}
            />
            {/* The lamp's switch, under it in the frame. */}
            <button type="button" className="sg-light" aria-pressed={lit} onClick={() => setLit((on) => !on)}>
              <span className="sg-light-dot" aria-hidden="true" />
              <span>{lit ? "Light on" : "Light off"}</span>
            </button>
          </>
        )}
        {MODEL > 0 && (
          <>
            <button
              type="button"
              className="sg-arrow sg-arrow-prev"
              aria-label="Previous picture"
              onClick={() => step(-1)}
              onPointerEnter={() => request(toward(-1))}
            >
              <Chevron dir={-1} />
            </button>
            <button
              type="button"
              className="sg-arrow sg-arrow-next"
              aria-label="Next picture"
              onClick={() => step(1)}
              onPointerEnter={() => request(toward(1))}
            >
              <Chevron dir={1} />
            </button>
          </>
        )}
      </div>

      <PhotoLightbox name={name} photos={photos} open={large} focus={focusY} onOpen={openLarge} onClose={() => setLarge(null)} />

      <style>{`
        .sg { display: flex; flex-direction: column-reverse; }
        .sg-stage { position: relative; width: min(100%, 560px); margin: 0 auto; aspect-ratio: ${FRAME}; overflow: hidden; touch-action: pan-y; }
        .sg-arrow { position: absolute; top: 50%; z-index: 2; display: flex; align-items: center; justify-content: center;
          width: 44px; height: 64px; margin-top: -32px; padding: 0; border: 0; background: none; cursor: pointer;
          color: ${ARROW_INK}; opacity: ${ARROW_DIM}; transition: opacity 300ms ease; -webkit-tap-highlight-color: transparent;
          filter: drop-shadow(0 0 2px rgba(0, 0, 0, 0.55)); }
        .sg-arrow-prev { left: 0; }
        .sg-arrow-next { right: 0; }
        @media (hover: hover) { .sg-arrow:hover { opacity: 1; } }
        .sg-arrow:focus-visible { outline: 1px solid rgba(198, 155, 92, 0.5); outline-offset: -8px; }
        .sg-thumbs { display: flex; justify-content: center; gap: 10px; margin-top: 12px; padding: 0 16px; }
        /* Shrinking where the row would not fit: eight thumbnails at 44px are wider than a 375px phone. */
        .sg-thumb { position: relative; flex: 0 1 44px; min-width: 0; aspect-ratio: 64 / 86; padding: 0; border: 0; background: none; cursor: pointer;
          opacity: ${DIM}; transition: opacity 300ms ease; animation: sg-in 400ms ease; }
        .sg-thumb:hover { opacity: 0.75; }
        .sg-thumb[aria-pressed="true"] { opacity: 1; cursor: default; }
        .sg-thumb::after { content: ""; position: absolute; inset: 0; border: 0.5px solid ${EDGE}; opacity: 0; transition: opacity 300ms ease; pointer-events: none; }
        .sg-thumb[aria-pressed="true"]::after { opacity: 1; }
        .sg-thumb > img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; }
        .sg-thumb-model { animation: none; }
        .sg-thumb-model > img { object-fit: contain; padding: 8% 0 24%; }
        .sg-thumb-model > span { position: absolute; left: 0; right: 0; bottom: 9%; text-align: center;
          font-family: var(--font-heading); font-size: ${JULIUS_MIN}px; letter-spacing: ${TRACK}; line-height: 1; color: #E9E4DC; }
        @keyframes sg-in { from { opacity: 0; } }

        .sg-light { position: absolute; left: 50%; bottom: 18px; transform: translateX(-50%); display: flex; align-items: center; gap: 10px;
          padding: 10px 14px 10px calc(14px + ${TRACK}); border: 0; background: none; cursor: pointer; white-space: nowrap;
          font-family: var(--font-heading); font-size: ${JULIUS_MIN}px; letter-spacing: ${TRACK}; line-height: 1; text-transform: uppercase; color: ${TEXT};
          transition: opacity 150ms, color 400ms; animation: sg-in 1.2s ease; }
        .sg-light:hover { opacity: 0.6; }
        .sg-light[aria-pressed="true"] { color: #E9E4DC; }
        .sg-light-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; border: 1px solid ${GOLD}; background: transparent;
          transition: background-color 400ms, box-shadow 400ms; }
        .sg-light[aria-pressed="true"] .sg-light-dot { background: ${GOLD}; box-shadow: 0 0 8px 2px rgba(255, 190, 110, 0.55); }

        @media (min-width: 1024px) {
          .sg { flex-direction: row; align-items: flex-start; }
          .sg-thumbs { flex-direction: column; justify-content: flex-start; gap: ${u(18)}; margin: 0; padding: 0; width: max(40px, ${u(64)}); }
          .sg-thumb { flex: none; width: 100%; }
          .sg-stage { width: ${u(640)}; margin: 0 0 0 ${u(60)}; }
          .sg-light { bottom: ${u(30)}; }
        }
      `}</style>
    </div>
  )
}

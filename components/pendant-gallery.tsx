"use client"

import { useEffect, useRef, useState } from "react"
import { PendantViewer, lookOf } from "@/components/pendant-viewer"
import { PhotoLightbox } from "@/components/photo-lightbox"
import { useChoice } from "@/components/pendant-order"
import { u } from "@/lib/canvas-length"
import { JULIUS_MIN, TRACK } from "@/lib/type"

/**
 * A photograph of the pendant, as three files: one for a computer, a narrower
 * cut for a phone, which downloads only what a phone can show, and a thumbnail
 * for the gallery's column, a few kilobytes each.
 */
export type PendantPhoto = { src: string; phone: string; thumb: string; alt: string }

/** Screens this narrow and narrower get a photograph's phone file. */
const PHONE_MEDIA = "(max-width: 640px)"

/**
 * The model, drawn at 54.6% of the size that would fill the frame. The author
 * found it overbearing at full size beside the photographs, where the pendant
 * is a small thing in a large picture, and it was set at 35%. On 2026-09-25,
 * with the metals to be looked at in it, the author asked for it 1.3 times
 * that, 45.5%, and later the same day 1.2 times that again.
 */
const MODEL_SIZE = 0.546

/**
 * How far above the frame's middle the model stands, as a share of the
 * frame's height: 50px in the 875px frame of a computer screen, asked for by
 * the author on 2026-09-25, and in proportion on a smaller frame.
 */
const MODEL_LIFT = 50 / 875

/**
 * The frame's proportion, width to height: the author's own crop, 1440 × 1968,
 * which every photograph was recropped to on 2026-09-23 but the ones worn,
 * which stay 2:3 and lose a little top and bottom here. The author's design
 * draws the frame 640 wide, so 875 tall.
 */
const FRAME = "30 / 41"

/** How long one photograph takes to give way to the next. */
const FADE_MS = 700

/** The thumbnails not shown, as the design dims them. */
const DIM = 0.45

/** The active thumbnail's hairline: one device pixel on a 2× screen, as drawn. */
const EDGE = "#8E8982"

/**
 * The chevrons: the "3D" mark's light ink at 0.7, full under the pointer, with
 * a faint shadow so they read on a light photograph as on a dark one. In the
 * work in progress gallery's grey they stood on the page's ground; over Second
 * Wind's grey stone they could not be seen (2026-11-25).
 */
const ARROW_INK = "#E9E4DC"
const ARROW_DIM = 0.7

/** A finger moved this far sideways over a photograph is a swipe, px. */
const SWIPE_PX = 40

/** A thin chevron, pointing left or right: the work in progress gallery's own. */
function Chevron({ dir }: { dir: -1 | 1 }) {
  return (
    <svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true">
      <path d={dir < 0 ? "M7 1L1 7L7 13" : "M1 1L7 7L1 13"} stroke="currentColor" strokeWidth="1" strokeLinecap="square" />
    </svg>
  )
}

/**
 * The gallery of a pendant's page: its photographs one at a time in a frame,
 * and a column of thumbnails beside it that choose between them — the one
 * shown at full strength inside a hairline, the rest dimmed. The last
 * thumbnail is the pendant itself, small on the collection's ground, marked
 * 3D: it puts the model in the frame, to be turned by hand.
 *
 * A thumbnail crossfades the frame to its photograph. A click on the
 * photograph opens it large, as wide as the screen, scrolled to the height
 * clicked (`photo-lightbox.tsx`, 2026-11-25, the author's asking; until then
 * the click moved the frame on to the next photograph, which the chevrons do
 * now); going on in it moves the frame along, so on closing the frame shows
 * the last one seen. On the model a click opens nothing, because a drag there
 * turns the pendant.
 *
 * A photograph is fetched only when it is shown or next in line, or when the
 * pointer comes to its thumbnail, and the frame changes to it only once it has
 * arrived, so a fade never passes through an empty frame. The model's viewer,
 * and three.js with it, is mounted only while the model is shown, so it is not
 * drawing sixty frames a second under a photograph, and a visitor who never
 * asks for it never downloads it.
 *
 * The model wears the metal chosen in the order panel beside it, and each new
 * choice there turns the frame to the model, from whichever photograph it was
 * on: the author asked for it on 2026-09-25, because a metal chosen while a
 * photograph is shown would otherwise change nothing that can be seen. The
 * choice the page opens on does not; the frame opens on the first photograph.
 *
 * On a computer the thumbnails stand in a column to the left of the frame; on
 * a phone they run in a row under it.
 *
 * Two thin chevrons at the frame's sides step through it (2026-11-25, the
 * author's asking, with Satori's renders: "subtle, as in the other galleries",
 * so the chevrons are the work in progress gallery's on /body, in
 * `body-wip-gallery.tsx`, at its 8 × 14, dimmed until the pointer comes to
 * them; in a light ink, as they stand over the pictures). They go the thumbnails' way, the model included as the last,
 * and round: from the model on to the first photograph, back from the first to
 * the model. They are there on a phone too, where a sideways swipe over a
 * photograph does the same; over the model a swipe turns the pendant, as a drag
 * does, and the chevrons are the way out of it.
 */
export function PendantGallery({
  name,
  model,
  cutout,
  photos,
}: {
  name: string
  model: string
  cutout: string
  photos: PendantPhoto[]
}) {
  const MODEL = photos.length
  // What the frame shows, and what was last asked for: they differ only while
  // a photograph asked for is still on its way.
  const [shown, setShown] = useState(0)
  const [wanted, setWanted] = useState(0)
  const wantedRef = useRef(0)
  // A pendant with no photographs yet (Satori's, 2026-11-10) opens on the model.
  const [fetched, setFetched] = useState(() => new Set(MODEL ? [0, 1 % MODEL] : []))
  const loaded = useRef(new Set<number>())

  const request = (i: number) => {
    if (i < MODEL) setFetched((prev) => (prev.has(i) ? prev : new Set(prev).add(i)))
  }

  const arrive = (i: number) => {
    setShown(i)
    request((i + 1) % MODEL)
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

  // The chevrons and the swipe: one step along the thumbnails, the model being
  // the last, round either way. Counted from what was last asked for, so quick
  // steps go on from each other even while a photograph is on its way.
  const ITEMS = MODEL + 1
  const toward = (d: number) => (wantedRef.current + d + ITEMS) % ITEMS
  const step = (d: number) => ask(toward(d))

  // A swipe, and the click on the photograph it must not also be.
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

  const { picked } = useChoice()
  useEffect(() => {
    // Only a new choice turns the frame, so only the count is watched; `ask`
    // is remade every render and reads nothing that would go stale.
    if (picked.picks) ask(MODEL)
  }, [picked.picks])

  return (
    <div className="pg">
      <div className="pg-thumbs">
        {photos.map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            className="pg-thumb"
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
          className="pg-thumb pg-thumb-model"
          aria-label={`${name} in three dimensions`}
          aria-pressed={wanted === MODEL}
          onClick={() => ask(MODEL)}
        >
          <img src={cutout.replace(/\.avif$/, "-thumb.avif")} alt="" decoding="async" />
          <span aria-hidden="true">3D</span>
        </button>
      </div>

      <div
        className="pg-stage"
        onPointerDown={(e) => {
          // Over a photograph only: over the model a drag turns the pendant.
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
          <PendantViewer
            src={model}
            label={`${name}, in three dimensions — drag to turn it`}
            className="absolute inset-0"
            style={{ width: "100%", height: "100%", cursor: "grab" }}
            size={MODEL_SIZE}
            lift={MODEL_LIFT}
            look={lookOf(picked.metal, picked.option)}
          />
        )}
        {MODEL > 0 && (
          <>
            <button
              type="button"
              className="pg-arrow pg-arrow-prev"
              aria-label="Previous picture"
              onClick={() => step(-1)}
              onPointerEnter={() => request(toward(-1))}
            >
              <Chevron dir={-1} />
            </button>
            <button
              type="button"
              className="pg-arrow pg-arrow-next"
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

      {/* The column and the frame at the design's own sizes on a computer:
          thumbnails 64 × 86, 18 apart, the frame 60 to their right. On a phone
          the frame is the page's width, or 560 at most on a tablet, and the
          thumbnails a row under it. */}
      <style>{`
        .pg { display: flex; flex-direction: column-reverse; }
        .pg-stage { position: relative; width: min(100%, 560px); margin: 0 auto; aspect-ratio: ${FRAME}; overflow: hidden; touch-action: pan-y; }
        /* The chevrons, at the frame's middle height, 18px in from its sides,
           in 44px to tap. Above the photographs and the model alike. */
        .pg-arrow { position: absolute; top: 50%; z-index: 2; display: flex; align-items: center; justify-content: center;
          width: 44px; height: 64px; margin-top: -32px; padding: 0; border: 0; background: none; cursor: pointer;
          color: ${ARROW_INK}; opacity: ${ARROW_DIM}; transition: opacity 300ms ease; -webkit-tap-highlight-color: transparent;
          filter: drop-shadow(0 0 2px rgba(0, 0, 0, 0.55)); }
        .pg-arrow-prev { left: 0; }
        .pg-arrow-next { right: 0; }
        @media (hover: hover) { .pg-arrow:hover { opacity: 1; } }
        .pg-arrow:focus-visible { outline: 1px solid rgba(198, 155, 92, 0.5); outline-offset: -8px; }
        .pg-thumbs { display: flex; justify-content: center; gap: 10px; margin-top: 12px; }
        .pg-thumb { position: relative; flex: none; width: 44px; aspect-ratio: 64 / 86; padding: 0; border: 0; background: none; cursor: pointer;
          opacity: ${DIM}; transition: opacity 300ms ease; }
        .pg-thumb:hover { opacity: 0.75; }
        .pg-thumb[aria-pressed="true"] { opacity: 1; cursor: default; }
        .pg-thumb::after { content: ""; position: absolute; inset: 0; border: 0.5px solid ${EDGE}; opacity: 0; transition: opacity 300ms ease; pointer-events: none; }
        .pg-thumb[aria-pressed="true"]::after { opacity: 1; }
        .pg-thumb > img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; }
        .pg-thumb-model > img { object-fit: contain; padding: 10% 0 26%; }
        .pg-thumb-model > span { position: absolute; left: 0; right: 0; bottom: 9%; text-align: center;
          font-family: var(--font-heading); font-size: ${JULIUS_MIN}px; letter-spacing: ${TRACK}; line-height: 1; color: #E9E4DC; }
        @media (min-width: 1024px) {
          .pg { flex-direction: row; align-items: flex-start; }
          .pg-thumbs { flex-direction: column; justify-content: flex-start; gap: ${u(18)}; margin: 0; width: max(40px, ${u(64)}); }
          .pg-thumb { width: 100%; }
          .pg-thumb-model > span { font-size: ${JULIUS_MIN}px; }
          .pg-stage { width: ${u(640)}; margin: 0 0 0 ${u(60)}; }
        }
      `}</style>
    </div>
  )
}

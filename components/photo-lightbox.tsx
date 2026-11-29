"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import type { PendantPhoto } from "@/components/pendant-gallery"

/**
 * A product page's photograph opened large (2026-11-25, the author's asking,
 * for every product page: the pendants' and Heavy Light's).
 *
 * One click on the photograph in the gallery's frame opens it **as wide as the
 * screen**, whole and uncropped, and as tall as that makes it: on a computer
 * taller than the window, so it is scrolled down and up through (the wheel, a
 * trackpad, the keys ↑ ↓, Page Up/Down, Space). It opens scrolled to the height
 * that was clicked in the frame, so the part looked at is the part shown. On a
 * phone, as wide as the screen too, with the page's own dark above and below,
 * and two fingers pinch it larger (up to `MAX_ZOOM`), one finger then dragging
 * it about.
 *
 * The author's way there, the same afternoon: first the photograph at the
 * window's full height over the page veiled in #202020 at 80% (the page seen
 * through it at the sides), then a second click to zoom in; then, "not two
 * clicks", and "no dark margins left and right, the whole photograph": the
 * screen's width at once. The veil is still there where the picture does not
 * cover (a phone, above and below it).
 *
 * The rest is /seen's lightbox (`seen-lightbox.tsx`), so the site behaves one
 * way: on through the photographs with the chevrons (held at the middle of the
 * screen's sides), ← and →, or a sideways swipe on a phone, round from the last
 * to the first; out with a click or tap anywhere but the chevrons, the mark at
 * the top right, or Esc. The page behind stays where it was. The model is not
 * in it: it is turned in the frame.
 *
 * Nothing more is downloaded: it is the file the frame already shows (1317–1440
 * wide). Wider than that on a large screen it is enlarged a little and so a
 * little soft; larger files, fetched only on opening, would cure it.
 *
 * It is drawn into the page's body (a portal), so nothing the gallery stands
 * in can clip it or hold it under the menu.
 */

const FADE_MS = 350
const SWIPE_PX = 40
/** A finger that moves less than this is a tap, px. */
const TAP_PX = 10
/** The veil where the picture does not cover: the page's ground at 80%. */
const VEIL = "rgba(32, 32, 32, 0.8)"
const INK = "#E9E4DC"
/** The frame's proportion, assumed until a photograph's own is known. */
const FRAME_RATIO = 30 / 41
/** A pinch goes up to this. */
const MAX_ZOOM = 4

/** Keeps a pinched picture covering its rectangle: no ground shows at its edges. */
function clamp(b: DOMRect, t: { s: number; x: number; y: number }) {
  return {
    s: t.s,
    x: Math.min(0, Math.max(b.width * (1 - t.s), t.x)),
    y: Math.min(0, Math.max(b.height * (1 - t.s), t.y)),
  }
}

function Chevron({ dir }: { dir: -1 | 1 }) {
  return (
    <svg width="10" height="18" viewBox="0 0 10 18" fill="none" aria-hidden="true">
      <path d={dir < 0 ? "M9 1L1 9L9 17" : "M1 1L9 9L1 17"} stroke="currentColor" strokeWidth="1" strokeLinecap="square" />
    </svg>
  )
}

type Props = {
  name: string
  photos: PendantPhoto[]
  /** The photograph open, or null. */
  open: number | null
  /** Where in the frame it was clicked, top 0 to foot 1: the height it opens scrolled to. */
  focus?: number
  onOpen: (i: number) => void
  onClose: () => void
}

export function PhotoLightbox({ name, photos, open, focus = 0.5, onOpen, onClose }: Props) {
  // What is on screen, kept through the fade out after `open` has gone.
  const [shown, setShown] = useState<number | null>(null)
  const [visible, setVisible] = useState(false)
  // Each photograph's own proportion, once its file has been read.
  const [ratios, setRatios] = useState<Record<number, number>>({})
  const rootRef = useRef<HTMLDivElement>(null)
  const n = photos.length

  // The pinch on a phone, written straight to the layer's style so a moving
  // finger does not re-render: scale `s`, and the layer's offset in px.
  const zoomRef = useRef<HTMLDivElement>(null)
  const z = useRef({ s: 1, x: 0, y: 0 })
  const paint = (ms: number) => {
    const el = zoomRef.current
    if (!el) return
    const { s, x, y } = z.current
    el.style.transition = ms ? `transform ${ms}ms cubic-bezier(0.22, 0.61, 0.36, 1)` : "none"
    el.style.transform = `translate(${x}px, ${y}px) scale(${s})`
  }
  const box = () => zoomRef.current?.parentElement?.getBoundingClientRect()
  /** Zoom to `s` with the point (px, py) of the screen held where it is. */
  const zoomAt = (s: number, px: number, py: number) => {
    const b = box()
    if (!b) return
    const k = Math.min(MAX_ZOOM, Math.max(1, s))
    const p = z.current
    const cx = (px - b.left - p.x) / p.s
    const cy = (py - b.top - p.y) / p.s
    z.current = clamp(b, { s: k, x: px - b.left - cx * k, y: py - b.top - cy * k })
    paint(0)
  }
  const unzoom = (ms: number) => {
    z.current = { s: 1, x: 0, y: 0 }
    paint(ms)
  }
  const isZoomed = () => z.current.s > 1.001

  // Opened from the frame: scrolled to the height that was clicked, once the
  // picture's size is known. A step to the next keeps the scroll where it is.
  const pendingFocus = useRef<number | null>(null)
  const focusRef = useRef(focus)
  focusRef.current = focus
  const wasOpen = useRef(false)

  useEffect(() => {
    if (open !== null) {
      if (!wasOpen.current) pendingFocus.current = focusRef.current
      wasOpen.current = true
      setShown(open)
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)))
      return () => cancelAnimationFrame(r)
    }
    wasOpen.current = false
    setVisible(false)
    const t = window.setTimeout(() => setShown(null), FADE_MS)
    return () => window.clearTimeout(t)
  }, [open])

  const isOpen = open !== null
  const shownRatio = shown === null ? undefined : ratios[shown]
  useLayoutEffect(() => {
    const root = rootRef.current
    const f = pendingFocus.current
    if (!root || f === null || shownRatio === undefined) return
    pendingFocus.current = null
    const h = root.scrollHeight
    root.scrollTop = Math.max(0, Math.min(h - root.clientHeight, f * h - root.clientHeight / 2))
  }, [open, shown, shownRatio])

  // Back to unpinched on every new photograph.
  useEffect(() => {
    z.current = { s: 1, x: 0, y: 0 }
  }, [shown])

  const step = (d: number) => {
    if (open === null || n < 2) return
    onOpen((open + d + n) % n)
  }
  const stepRef = useRef(step)
  stepRef.current = step
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  // While open: the keys, and the page behind held still. The picture is
  // scrolled by hand here rather than by the browser, so nothing that glides
  // the page's own scroll can take the wheel and move the page instead.
  useEffect(() => {
    if (!isOpen) return
    const html = document.documentElement
    const was = html.style.overflow
    html.style.overflow = "hidden"
    const scrollBy = (dy: number) => {
      const root = rootRef.current
      if (root) root.scrollTop += dy
    }
    const onKey = (e: KeyboardEvent) => {
      const page = (rootRef.current?.clientHeight ?? window.innerHeight) * 0.9
      const by: Record<string, number> = { ArrowDown: 80, ArrowUp: -80, PageDown: page, PageUp: -page, " ": e.shiftKey ? -page : page }
      if (e.key === "Escape") return closeRef.current()
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault()
        return stepRef.current(e.key === "ArrowRight" ? 1 : -1)
      }
      if (e.key in by) {
        e.preventDefault()
        return scrollBy(by[e.key])
      }
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault()
        const root = rootRef.current
        if (root) root.scrollTop = e.key === "Home" ? 0 : root.scrollHeight
      }
    }
    const onWheel = (e: WheelEvent) => {
      if (e.cancelable) e.preventDefault()
      scrollBy(e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY)
    }
    const hold = (e: Event) => {
      if (e.cancelable) e.preventDefault()
    }
    const opts = { passive: false, capture: true } as const
    window.addEventListener("keydown", onKey, true)
    window.addEventListener("wheel", onWheel, opts)
    window.addEventListener("touchmove", hold, opts)
    rootRef.current?.focus({ preventScroll: true })
    return () => {
      html.style.overflow = was
      window.removeEventListener("keydown", onKey, true)
      window.removeEventListener("wheel", onWheel, opts)
      window.removeEventListener("touchmove", hold, opts)
    }
  }, [isOpen])

  // The two either side, fetched ahead, at the size this screen will ask for.
  useEffect(() => {
    if (open === null || n < 2) return
    const phone = window.matchMedia("(max-width: 640px)").matches
    for (const d of [1, -1]) {
      const p = photos[(open + d + n) % n]
      const im = new Image()
      im.src = phone ? p.phone : p.src
    }
  }, [open, n, photos])

  // A finger: a tap closes (or, pinched, unpinches); a drag scrolls the picture
  // up and down, or moves a pinched one about; a sideways swipe moves on. The
  // click that follows a drag, a swipe or a pinch is not a tap.
  const touch = useRef<{ x: number; y: number; zx: number; zy: number; top: number; moved: boolean } | null>(null)
  const pinch = useRef<{ d: number; s: number } | null>(null)
  const swiped = useRef(false)

  if (shown === null || typeof document === "undefined") return null
  const photo = photos[shown]
  // A photograph not yet read takes the last one's proportion, so the picture
  // does not jump between two of the same piece.
  const ratio = ratios[shown] ?? Object.values(ratios).pop() ?? FRAME_RATIO
  const measure = (img: HTMLImageElement | null) => {
    if (!img || !img.complete || !img.naturalWidth) return
    const r = img.naturalWidth / img.naturalHeight
    if (Math.abs(r - (ratios[shown] ?? 0)) > 0.001) setRatios((m) => ({ ...m, [shown]: r }))
  }
  const button = (label: string, onPress: () => void) => ({
    type: "button" as const,
    "aria-label": label,
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation()
      onPress()
    },
  })

  return createPortal(
    <div className="plb-shell" style={{ opacity: visible ? 1 : 0, transition: `opacity ${FADE_MS}ms ease` }}>
      <div
        ref={rootRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${name}, picture ${shown + 1} of ${n}`}
        tabIndex={-1}
        className="plb"
        onClick={() => {
          if (swiped.current) {
            swiped.current = false
            return
          }
          if (isZoomed()) return unzoom(300)
          onClose()
        }}
        onTouchStart={(e) => {
          swiped.current = false
          const [a, b] = [e.touches[0], e.touches[1]]
          if (a && b) {
            pinch.current = { d: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY), s: z.current.s }
            touch.current = null
            swiped.current = true
          } else if (a && !pinch.current) {
            const top = rootRef.current?.scrollTop ?? 0
            touch.current = { x: a.clientX, y: a.clientY, zx: z.current.x, zy: z.current.y, top, moved: false }
          }
        }}
        onTouchMove={(e) => {
          const [a, b] = [e.touches[0], e.touches[1]]
          const pc = pinch.current
          if (pc && a && b) {
            const d = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY)
            zoomAt(pc.s * (d / pc.d), (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2)
            return
          }
          const t = touch.current
          if (!t || !a) return
          const dx = a.clientX - t.x
          const dy = a.clientY - t.y
          if (Math.hypot(dx, dy) > TAP_PX) t.moved = true
          const bx = box()
          if (isZoomed() && bx) {
            z.current = clamp(bx, { s: z.current.s, x: t.zx + dx, y: t.zy + dy })
            paint(0)
          } else if (rootRef.current && Math.abs(dy) > Math.abs(dx)) {
            rootRef.current.scrollTop = t.top - dy
          }
        }}
        onTouchEnd={(e) => {
          if (pinch.current) {
            if (e.touches.length === 0) {
              pinch.current = null
              if (z.current.s < 1.05) unzoom(200)
            }
            return
          }
          const t = touch.current
          touch.current = null
          const p = e.changedTouches[0]
          if (!t || !p) return
          if (t.moved) swiped.current = true
          if (isZoomed()) return
          const dx = p.clientX - t.x
          const dy = p.clientY - t.y
          if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return
          step(dx < 0 ? 1 : -1)
        }}
      >
        <div className="plb-track">
          <div className="plb-pic" style={{ ["--a" as string]: ratio }}>
            <div ref={zoomRef} key={shown} className="plb-zoom">
              <picture>
                <source srcSet={photo.phone} media="(max-width: 640px)" />
                {/* eslint-disable-next-line @next/next/no-img-element -- `images.unoptimized` */}
                <img
                  src={photo.src}
                  alt={photo.alt}
                  draggable={false}
                  className="plb-img"
                  ref={measure}
                  onLoad={(e) => measure(e.currentTarget)}
                />
              </picture>
            </div>
          </div>
        </div>
      </div>

      {/* Held at the screen, over the scrolling picture. */}
      {n > 1 && (
        <>
          <button {...button("Previous picture", () => step(-1))} className="plb-btn plb-prev">
            <Chevron dir={-1} />
          </button>
          <button {...button("Next picture", () => step(1))} className="plb-btn plb-next">
            <Chevron dir={1} />
          </button>
        </>
      )}
      <button {...button("Close", onClose)} className="plb-btn plb-close">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M1 1 L15 15 M15 1 L1 15" stroke="currentColor" strokeWidth="1" fill="none" />
        </svg>
      </button>

      <style>{`
        .plb-shell { position: fixed; inset: 0; z-index: 70; }
        .plb {
          position: absolute; inset: 0; background: ${VEIL};
          overflow-x: hidden; overflow-y: auto; scrollbar-width: none; overscroll-behavior: contain;
          outline: none; cursor: zoom-out; touch-action: none;
        }
        .plb::-webkit-scrollbar { display: none; }
        /* The picture as wide as the screen, in its own proportion; in the
           middle where it is shorter than the screen (a phone). */
        .plb-track { min-height: 100%; display: flex; align-items: center; }
        .plb-pic { position: relative; flex: none; width: 100%; aspect-ratio: var(--a); overflow: hidden; animation: plb-in ${FADE_MS}ms ease; }
        .plb-zoom { position: absolute; inset: 0; transform-origin: 0 0; }
        .plb-zoom > picture { position: absolute; inset: 0; display: block; }
        .plb-img { display: block; width: 100%; height: 100%; object-fit: contain; user-select: none; -webkit-user-select: none; }
        .plb-btn {
          position: absolute; display: flex; align-items: center; justify-content: center;
          padding: 0; border: 0; background: none; cursor: pointer; color: ${INK};
          opacity: 0.7; transition: opacity 300ms ease; -webkit-tap-highlight-color: transparent;
          filter: drop-shadow(0 0 2px rgba(0, 0, 0, 0.55));
        }
        @media (hover: hover) { .plb-btn:hover { opacity: 1; } }
        .plb-btn:focus-visible { outline: 1px solid rgba(198, 155, 92, 0.5); outline-offset: -8px; }
        .plb-prev, .plb-next { top: 50%; width: 56px; height: 80px; margin-top: -40px; }
        .plb-prev { left: 0; }
        .plb-next { right: 0; }
        .plb-close { top: 8px; right: 8px; width: 48px; height: 48px; }
        @keyframes plb-in { from { opacity: 0 } to { opacity: 1 } }
      `}</style>
    </div>,
    document.body,
  )
}

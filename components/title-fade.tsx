"use client"

import { useEffect, useRef, type ReactNode } from "react"

/**
 * The homepage's one word, UNEARTHED, fading out with the first scroll
 * (2026-11-30, the author's asking: it should leave quickly, so the ground and
 * the pendants coming up out of it have the screen to themselves). It is gone
 * by `GONE_AT` of a screen of scroll; it comes back as the page goes back up.
 * Only its strength is written from the scroll; it still moves with the page.
 */
const GONE_AT = 0.18

export function TitleFade({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const paint = () => {
      raf = 0
      const o = 1 - window.scrollY / (GONE_AT * window.innerHeight)
      el.style.opacity = Math.min(1, Math.max(0, o)).toFixed(3)
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    paint()
    window.addEventListener("scroll", kick, { passive: true })
    window.addEventListener("resize", kick)
    return () => {
      window.removeEventListener("scroll", kick)
      window.removeEventListener("resize", kick)
      cancelAnimationFrame(raf)
    }
  }, [])
  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  )
}

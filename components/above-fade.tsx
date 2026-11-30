"use client"

import { useEffect, useRef, type ReactNode } from "react"

/**
 * A block of words that comes in softly as it comes up into the window and
 * stays lit while it is on the screen (2026-11-30, the Making page's words
 * set above its pictures, to try). It goes again only when it is back below
 * the window, so scrolling up brings it in again; above the window it stays
 * lit, as it was read. Played by the browser (a transition on a class), not
 * written from the scroll.
 */
export function AboveFade({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.classList.add("in")
        else if (e.boundingClientRect.top > 0) el.classList.remove("in")
      },
      { rootMargin: "0px 0px -10% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`mk-aw${className ? ` ${className}` : ""}`}>
      {children}
    </div>
  )
}

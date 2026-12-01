"use client"

import { useEffect, useRef } from "react"
import { RING_CLASS, type Radiant } from "@/lib/radiant"
import { STILL_MEDIA, still } from "@/lib/still"
import { TEXT_SIZE, TEXT_TRACK } from "@/lib/type"
import { TEXT_LEFT } from "@/lib/layout"

/**
 * Seconds the light takes to cross the ornament, from the innermost contour to
 * the rim. This is the wave's speed, and nothing else: how often a new one sets
 * out is `FOLLOW` below, and the two are deliberately not the same number.
 */
const CROSS_S = 11.2

/**
 * How far the wave ahead has travelled when the next leaves the centre, as a
 * share of the crossing.
 *
 * At 1 the drawing carries one wave at a time, the next leaving the middle
 * exactly as this one reaches the rim. Below that they overlap: at 0.8 a second
 * sets out with a fifth of the first's journey still to run, so for that fifth
 * the ornament is working at both ends at once — a wave breaking at the rim
 * while another opens out of the centre.
 *
 * It works by letting the contours' delays run past one cycle and wrap. The ramp
 * of delays is 1 / FOLLOW cycles long, so that is how many bands are in the
 * drawing at any moment: 1.25 of them here.
 */
const FOLLOW = 0.8

/**
 * How many contours carry the light at once — the width of the band, counted in
 * contours rather than seconds, so it holds its look when the speed or the
 * spacing above is changed.
 */
const BAND = 3

/** What a contour keeps of its ink between waves, and at the peak of one. */
const FLOOR = 0.35
const PEAK = 1

/**
 * How much of the room to its neighbour a lit contour uses, as a share.
 *
 * Each contour arrives knowing how far it could swell before it met the one
 * outside it (`--g`, from `lib/radiant.ts`), and each has a different amount of
 * room: the two innermost are four units apart in a 722 box, the outermost two
 * nineteen. So every contour travels the same *share* of its own gap rather
 * than the same distance, and the whole drawing opens out by an equal-looking
 * step at every radius.
 *
 * At 0.9 a contour stops a tenth of the gap short of its neighbour — close
 * enough to read as almost touching, with a hair of daylight left. The
 * neighbour itself is a step behind in the wave and has not begun to move when
 * this one is at its widest, so the two never meet.
 *
 * That is the figure the drawing keeps while the page is still. The scroll
 * carries it well past 1 and the lines do then cross — see `DRIVE_NEAR`.
 */
const NEAR = 0.9

/**
 * What the reader's scroll adds to the two figures above.
 *
 * The rosette at the centre already quickened under the hand while the contours
 * around it kept one pace whatever happened, and the drawing read as two
 * mechanisms sharing a centre rather than as one. They now run off the same
 * velocity: while the page is moving the wave travels faster and every contour
 * opens further into its own gap, and both ebb back to their resting figures
 * within about a second of the page coming to rest.
 *
 * The drive is `v / (v + DRIVE_HALF)` — a share, never a multiple, and a very
 * steep one: an easy turn of the wheel already stands at four fifths of it, and
 * a hard flick spends the last fifth. The drawing has two readings and a short
 * road between them — held, and driven — which is what was asked of it. Measured
 * in the page: at rest a contour takes 0.9 of its gap, on an easy scroll 1.8, on
 * a hard one 2.0, and there is nothing past 2.03 for a flick to find.
 *
 * Note that a jump — `scrollTo`, an anchor, the browser restoring a position —
 * arrives as one enormous delta and drives the ornament as hard as anything a
 * hand can do. That is left alone: a page that has just been thrown somewhere is
 * exactly when the drawing may as well be at full tilt.
 */
const DRIVE_HALF = 12
/** Turns of speed added at the top of the drive; 1 would be twice the pace. */
const DRIVE_RATE = 3.2
/**
 * Share of its own gap a contour takes at the top of the drive, over NEAR.
 *
 * Past 1 — which a driven contour is, well past — it does not stop at the gap
 * but crosses where its neighbour rests. That is deliberate and it is what makes
 * the drive legible: at rest each contour holds its lane, and under the hand the
 * lit band gathers and rides over the lines ahead of it. The band is three
 * contours wide, so the neighbour being crossed is itself already rising, and
 * the two swell together rather than one cutting through a line that is standing
 * still. The outermost reaches some way past the artwork's own box; the section
 * lifts the clip for it, and the room this ornament keeps from the text beside
 * it absorbs the rest.
 */
const DRIVE_NEAR = 1.13

/** The ornament's own centre, measured across all fifteen contours. */
const CENTRE = 360.9

/**
 * The lines are drawn one device pixel wide, whatever size the drawing is shown
 * at (2026-10-23, the author's asking).
 *
 * The export draws every contour and the rosette at 0.6 units, in boxes of 722
 * and 358. Shown at 420px on a screen of ordinary density that came to 0.35px,
 * and on a phone, at 80% of the page, not much more in device pixels. A screen
 * cannot draw a line thinner than its pixel: it smears it, and on the curves
 * whole stretches fall between pixels, so the lines read as broken and dotted
 * on the second monitor and on phones, and the ornament looked paler there than
 * the rest of the site. Scaled by the wave, they shimmered too.
 *
 * So the strokes no longer scale (`vector-effect: non-scaling-stroke`) and are
 * 1px wide on every screen. The same day they were first set to one *device*
 * pixel, which on a phone is half or a third of a CSS pixel; the author found
 * them still dotted in Chrome's phone view and asked for 1px everywhere. To
 * keep the drawing as fine as the export meant, the lines lose the ink they
 * gained: `--sr-ink` is how wide the export's line would have been, in CSS
 * pixels, so a line drawn at a third of a pixel now shows at a third of the
 * ink. LINE_INK_MIN is the least it takes, because a solid pixel at a third of
 * the ink reads fainter than the smeared line it replaces did.
 */
/**
 * The statement, the author's text of 2026-11-23 (the second that day; the
 * first kept only its last sentence), set in lines by sense: a stanza to a
 * sentence, a line to a phrase. Each line breaks where the phrase does, never
 * after an article or a preposition; a comma or the dash ends a line rather
 * than opening one. The second sentence goes in four short lines rather than
 * two long ones so every line is under 280px — the same setting then holds on a
 * phone's 311px column as on a computer. The last stanza lays "just enough
 * metal to exist" and "enough weight to anchor the hand" one under the other,
 * the pair they are; the dash is tied to "exist" by a no-break space.
 */
const STATEMENT: string[][] = [
  ["Two distinct forms,", "opposed in silhouette and balance."],
  ["Rather than mirroring each other", "in different finishes,", "White and Black are sculpted", "as separate counterparts."],
  ["Reduced to what is essential,", "each piece holds just enough metal to exist —", "and enough weight to anchor the hand."],
]

/** The ornament's lines on the dark (the export draws them #5C4C34, for white). */
const ORNAMENT_INK = "#c8b088"

const EXPORT_LINE = 0.6
const EXPORT_BOX = 722
const LINE_INK_MIN = 0.55

/**
 * The Chess Set's statement: its text on the left, the radiant ornament on
 * the right. (The commission note and a CONTACT link stood under the line until
 * 2026-11-23; they close the page now, in `chess-set-closing.tsx`.) The rosette at the centre of the radiant
 * turns continuously and speeds up with the scroll, so the drawing reads as a
 * mechanism rather than a static frame.
 *
 * The radiant itself is no longer a flat image: its fifteen contours arrive
 * ranked from the centre out (see `lib/radiant.ts`) and take the light in turn,
 * so a band climbs from the middle to the rim and begins again. That band answers
 * to the scroll as the rosette does — faster, and opening further, while the page
 * is moving. It is Presence's halo said in the only way this drawing allows —
 * see the note in that file for why its rings could not simply be copied here.
 */
export function ChessSetStatement({ radiant, rosette }: { radiant: Radiant; rosette: string }) {
  const rosetteRef = useRef<HTMLDivElement>(null)
  const ornamentRef = useRef<HTMLDivElement>(null)
  const rotationRef = useRef(0)
  const velocityRef = useRef(0)
  /** The share of the drive last written out, so a still page writes nothing. */
  const driveRef = useRef(-1)
  const lastScrollYRef = useRef(0)
  const animationFrameRef = useRef<number>(0)
  // Degrees per second at rest, and how hard scrolling drives it on top. Both
  // were taken to two fifths of what they were together, so the rosette turns
  // slower without changing character — scrolling still quickens it by the same
  // proportion of its own pace.
  const baseSpeed = 12
  const scrollBoost = 0.8

  /**
   * The rosette's angle is written straight to its element rather than held in
   * state. Through state this ran React over the whole section sixty times a
   * second, and every one of those passes rewrote the radiant's inlined SVG —
   * which threw away the fifteen contours and started their wave again from
   * zero, so the light never got anywhere. One number on one element per frame
   * costs the compositor a transform and React nothing at all.
   */
  useEffect(() => {
    let lastTime = performance.now()

    /**
     * The fifteen contours' own animations, taken on the first frame — by then
     * the section has been painted once and the browser has certainly made
     * them.
     *
     * Their speed is changed through `playbackRate`, not by rewriting
     * `animation-duration`: the duration is what every contour's delay is
     * measured against, so rewriting it would throw all fifteen to new points of
     * the cycle and scatter the band. A playback rate leaves each animation
     * exactly where it stands and only carries it on faster, so the wave keeps
     * its shape and simply quickens.
     *
     * A reader who has asked the system for reduced motion has no animations
     * here at all, and this stays empty for the life of the page.
     */
    let rings: Animation[] | null = null

    const animate = (currentTime: number) => {
      const deltaTime = (currentTime - lastTime) / 1000
      lastTime = currentTime

      if (!rings) {
        rings = Array.from(
          ornamentRef.current?.querySelectorAll<SVGPathElement>(`.${RING_CLASS}`) ?? [],
        ).flatMap((ring) => ring.getAnimations())
      }

      velocityRef.current *= 0.95
      const speed = Math.abs(velocityRef.current)
      const totalSpeed = baseSpeed + speed * scrollBoost
      rotationRef.current = (rotationRef.current + totalSpeed * deltaTime) % 360
      if (rosetteRef.current) {
        rosetteRef.current.style.transform = `rotate(${rotationRef.current}deg)`
      }

      // The same velocity the rosette turns on, read as a share of the drive
      // rather than as a number of degrees.
      const drive = speed / (speed + DRIVE_HALF)
      // Written only once it has actually moved. The rate reaches fifteen
      // animations and the share fifteen elements' styles; on a still page it is
      // the same figure frame after frame, and not worth a recalculation apiece.
      if (Math.abs(drive - driveRef.current) > 0.002) {
        driveRef.current = drive
        const rate = 1 + DRIVE_RATE * drive
        for (const ring of rings) ring.playbackRate = rate
        ornamentRef.current?.style.setProperty("--sr-near", (NEAR + DRIVE_NEAR * drive).toFixed(3))
      }

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animationFrameRef.current = requestAnimationFrame(animate)
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current)
    }
  }, [])

  // The ink that keeps a 1px line as fine as the export's line.
  useEffect(() => {
    const ornament = ornamentRef.current
    if (!ornament) return
    const fit = () => {
      const drawn = (EXPORT_LINE * ornament.clientWidth) / EXPORT_BOX
      ornament.style.setProperty("--sr-ink", Math.min(1, Math.max(LINE_INK_MIN, drawn)).toFixed(3))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(ornament)
    return () => observer.disconnect()
  }, [])

  // Seconds from one contour taking the light to the next — the wave's speed,
  // spread over the gaps between the contours rather than over the contours
  // themselves, since the light travels between them.
  const step = CROSS_S / (radiant.count - 1)
  // How often a contour lights again, which is how often a wave sets out.
  const cycle = CROSS_S * FOLLOW
  // The band's width, as the share of a cycle one contour spends lit.
  const lit = (BAND * step) / cycle

  useEffect(() => {
    // The still site (2026-11-22, lib/still.ts): the scroll no longer stirs the light.
    if (still()) return
    const handleScroll = () => {
      const scrollY = window.scrollY
      const scrollDelta = scrollY - lastScrollYRef.current
      lastScrollYRef.current = scrollY
      velocityRef.current += scrollDelta * 0.5
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <>
      <style>{`
        .statement-section {
          width: 100%;
          /* The 180px that used to close this section have come down to 100.
             The pieces that follow are photographed with a good deal of white
             above them — a third of the frame over the shorter pairs — and that
             white reads as part of the gap, so the room measured here is not the
             room the eye sees. */
          /* On the dark, the board's fifth square, between the board's
             white and the pieces' (2026-11-21, the author's asking: the page
             as a chessboard). On white until then; 100px under it then, for
             the white the pieces' photographs leave above them, which now
             stands on the other side of an edge, so it closes as it opens. */
          background-color: #202020;
          /* 160px over and under until 2026-11-23, when the author asked for
             the bar to be smaller: the ornament sets its height, and the dark
             round it is what came down. The outermost contour swells some 15px
             past the drawing at most, well inside this. */
          padding: 80px 0 80px;
        }
        /* The words on the site's left line (TEXT_LEFT, 2026-11-30, the
           cleanup: they stood 68px in on a laptop until then), the ornament
           centred in what is left to their right, shrinking if it must so it
           never comes closer to the words than 64px. */
        .statement-inner {
          padding: 0 48px 0 ${TEXT_LEFT};
          display: flex;
          align-items: center;
          gap: 64px;
        }
        .statement-text {
          flex: 0 0 auto;
        }
        /* Manrope since 2026-11-23 (the author's asking; Julius, uppercase,
           until then), at the site's one size and tracking, in Body's grey
           on the dark. A line of 2, as Making's editorial setting. */
        .statement-lead {
          font-family: var(--font-text), sans-serif;
          font-weight: 400;
          font-size: ${TEXT_SIZE}px;
          letter-spacing: ${TEXT_TRACK};
          line-height: 2;
          color: #888;
          margin: 0;
        }
        /* A stanza to a sentence, half a line apart, as on Making. */
        .statement-lead + .statement-lead {
          margin-top: 1em;
        }
        /* A line to a phrase (STATEMENT, above), on every screen. The
           longest is 272px; on a screen too narrow for it (under ~340px) it
           wraps, balanced, rather than run out of the column. */
        .statement-l {
          display: block;
          text-wrap: balance;
        }
        /* Ornament — radiant frame with the rosette turning at its centre */
        .statement-ornament {
          position: relative;
          flex: 0 0 auto;
          margin: 0 auto;
          width: min(clamp(300px, 38vw, 560px), calc(100vw - ${TEXT_LEFT} - 272px - 64px - 48px));
          aspect-ratio: 1 / 1;
          /* How much of its gap a lit contour takes: NEAR while the page is
             still, driven up from the scroll loop below. It is written here,
             once, rather than on each contour — the fifteen inherit it, so a
             frame of drive costs one property write. */
          --sr-near: ${NEAR};
          /* 1px on every screen, and the ink to go with it until the page
             has measured the ornament; see EXPORT_LINE above. */
          --sr-line: 1px;
          --sr-ink: ${LINE_INK_MIN};
        }
        .statement-ornament path {
          vector-effect: non-scaling-stroke;
          stroke-width: var(--sr-line);
          /* The export's dark bronze (#5C4C34) reads on white and is lost on
             the dark (2026-11-21): the same warm hue, light, so the drawing
             keeps about the weight it had against white. */
          stroke: ${ORNAMENT_INK};
        }
        .statement-radiant {
          width: 100%;
          height: 100%;
          display: block;
          /* The drawing used to be held at half ink. That half now lives in the
             wave below instead, which rests under it and peaks above it, so the
             lit band reads brighter than the frame ever was. */
          opacity: var(--sr-ink);
        }
        .statement-radiant svg {
          /* An SVG clips to its own box by default. The outermost contour sits
             on that edge, so it needs the clip lifted to swell like the rest —
             it reaches some fifteen pixels past the drawing at most, well inside
             the 80px this ornament keeps from the text beside it. */
          overflow: visible;
        }
        .${RING_CLASS} {
          transform-box: view-box;
          transform-origin: ${CENTRE}px ${CENTRE}px;
          animation: sr-wave ${cycle.toFixed(3)}s linear infinite;
          /* Rank 0 is the innermost contour and has to reach the peak first, so
             it runs the furthest ahead — a negative delay starts an animation
             that far into its cycle. The ramp is longer than one cycle here, and
             the surplus wraps: that wrap is the second wave. */
          animation-delay: calc((${radiant.count - 1} - var(--i)) * ${(-step).toFixed(4)}s);
          will-change: opacity, transform;
        }
        @keyframes sr-wave {
          0%   { opacity: ${FLOOR}; transform: scale(1); }
          /* Its own gap, less the hair the share above leaves. That share is a
             variable and not a number because the scroll moves it; the outermost
             carries --g: 1, so it brightens where it stands whatever it is. */
          ${(lit * 35).toFixed(2)}%  { opacity: ${PEAK}; transform: scale(calc(1 + (var(--g) - 1) * var(--sr-near))); }
          ${(lit * 100).toFixed(2)}%  { opacity: ${FLOOR}; transform: scale(1); }
          100% { opacity: ${FLOOR}; transform: scale(1); }
        }
        @media ${STILL_MEDIA} {
          /* Held at the light's own average, so the drawing keeps its weight. */
          .${RING_CLASS} { animation: none; opacity: 0.5; }
        }
        .statement-rotita {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 42%;
          height: 42%;
          margin: -21% 0 0 -21%;
          opacity: calc(0.65 * var(--sr-ink));
        }
        @media (max-width: 900px) {
          /* 110px until 2026-11-23, brought down with the desktop's. */
          .statement-section {
            padding: 64px 0 64px;
          }
          .statement-inner {
            flex-direction: column;
            align-items: center;
            gap: 64px;
            padding: 0 32px;
          }
          .statement-text {
            flex: 1 1 auto;
            max-width: 420px;
            text-align: center;
          }
          .statement-ornament {
            width: min(80vw, 420px);
          }
        }
      `}</style>

      <section className="statement-section">
        <div className="statement-inner">
          {/* Only the line since 2026-11-23 (the author's text of that day):
              the commission note, its rule and the CONTACT link went to the
              page's end, `components/chess-set-closing.tsx`, under the pieces.
              Since the afternoon of that day, the author's longer text, in
              lines by sense, the same on every screen (STATEMENT, above). */}
          <div className="statement-text">
            {STATEMENT.map((stanza) => (
              <p key={stanza[0]} className="statement-lead">
                {stanza.map((line, i) => (
                  <span key={line} className="statement-l">
                    {line}
                    {i < stanza.length - 1 ? " " : null}
                  </span>
                ))}
              </p>
            ))}
          </div>

          <div className="statement-ornament" ref={ornamentRef}>
            {/* Radiant frame — its contours take the light in turn, inside out */}
            <div
              className="statement-radiant"
              dangerouslySetInnerHTML={{ __html: radiant.html }}
            />
            {/* Rosette — turns with the scroll, centred on the radiant */}
            <div
              ref={rosetteRef}
              aria-hidden="true"
              className="statement-rotita"
              style={{ transformOrigin: "center center" }}
              dangerouslySetInnerHTML={{ __html: rosette }}
            />
          </div>
        </div>
      </section>
    </>
  )
}

/**
 * One of Making's passages on the homepage (2026-12-01, the author's asking):
 * paragraphs of lines broken where the author broke them, each line's parts on
 * one line on a computer and one under the other where the screen is narrow
 * (see `MAKING_DRAWN` in `lib/making-words.ts`). Set by the lamp
 * (`space-lamp.tsx`) and the found wood (`home-found.tsx`), in the lamp's
 * Manrope lines (`.sl-lines`: 12px, line-height 2, #888).
 */
export const MAKING_PASSAGE_CSS = `
.mp{margin:22px 0 0;font-family:var(--font-text),sans-serif;font-weight:400;font-size:12px;line-height:2;letter-spacing:.04em;color:#888}
.mp-p{margin:0}
.mp-p + .mp-p{margin-top:1em}
.mp-line{display:block}
@media (max-width:1179px){.mp-part{display:block}}
`

export function MakingPassage({ paragraphs, className }: { paragraphs: string[][][]; className?: string }) {
  return (
    <div className={className ? `mp ${className}` : "mp"}>
      {paragraphs.map((lines, i) => (
        <p key={i} className="mp-p">
          {lines.map((parts, j) => (
            <span key={j} className="mp-line">
              {parts.map((part, k) => (
                <span key={k} className="mp-part">
                  {part}
                </span>
              ))}
            </span>
          ))}
        </p>
      ))}
    </div>
  )
}

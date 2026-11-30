/**
 * Making's words on the homepage, five lines broken as the author broke them
 * (2026-11-18). Kept here, apart from `components/making-section.tsx`, since
 * 2026-11-30: the lamp's section (`components/space-lamp.tsx`, a client
 * component) sets them now, and importing them from the Making section would
 * carry that whole server component into the browser's bundle.
 */
export const MAKING_LINES = [
  "Pandov pieces are born from",
  "reimagining reclaimed objects,",
  "treating found natural forms,",
  "and an endless sea of drawings",
  "brought to life through technology.",
]

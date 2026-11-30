import { redirect } from "next/navigation"

/**
 * /terra was the trial address of "the ground" (2026-11-29), beside the
 * homepage with the doors. The author kept it the same evening and it is the
 * homepage now (`app/page.tsx`); the doors are kept at /homepage-vechi. This
 * address only sends a reader, or an old tab, to the homepage. It can be
 * deleted with its folder.
 */
export default function TerraTrial() {
  redirect("/")
}

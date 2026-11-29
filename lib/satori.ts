import type { Material, Pendant } from "@/lib/second-wind"
import type { PendantPhoto } from "@/components/pendant-gallery"

/*
 * Satori, the second collection on /body to be finished (2026-11-10, the
 * author's asking: moved up from the work in progress, above the rule, under
 * a beating diamond of its own). Four pendants, each on a page of its own at
 * /body/satori/<slug>, drawn by the same `PendantPage` as Second Wind's.
 *
 * Two forms, each in two sizes, from the author's 3ds Max exports in
 * D:\PANDOV\2_BODY\2_SATORI\Export OBJ (Satori1–4.obj), made into
 * public/models/satori-<n>.glb with scripts/obj-to-glb.mjs: a ring (1, 3) and
 * a sun of rays (2, 4), each with the bird at its foot, the two small ones
 * first. The heights are the models' own, as the script measured them.
 *
 * The order is the author's (2026-11-11): the exports were renamed so that the
 * small ring is 1 and the large one 3 (they were the other way round on
 * 2026-11-10), and re-exported, Satori 2 redrawn symmetric. The number is
 * also the page's slug, the model's and the pictures' names, so all of them
 * follow the export: Satori1.obj is satori-1 everywhere.
 *
 * The pictures (2026-11-25, the author's asking): three renders of each
 * pendant in gold, made by the author in 3ds Max, D:\PANDOV\2_BODY\2_SATORI\
 * Satori<n>_<k>.png, 1800 × 1800 on the pages' own #202020 with a ground of
 * stone or sand under the piece. Each is cut to the gallery's 30:41 about its
 * middle (1317 × 1800: the pieces all stand within the middle 1317) and
 * encoded as Second Wind's photographs are, into
 * public/images/body/satori-<n>/satori-<n>-<k>[-phone|-thumb].avif: at its
 * own 1317 wide for a computer (not raised to Second Wind's 1440), 1080 for a
 * phone, 176 for the thumbnail, AVIF q90 (all under 260KB). They are renders,
 * not photographs, until the pieces are cast and photographed.
 *
 * The cut-outs here (`satori-<n>-pendant.avif`, and its -thumb, the gallery's
 * 3D mark) and the renders on /body/satori are frames of the same model drawn
 * by the site's own viewer in gold plating, saved in
 * D:\PANDOV\2_BODY\2_SATORI\WEB RENDERS.
 *
 * Still the author's to give: each pendant's name, its statement and its line
 * (the pages show none until then).
 */

/**
 * The prices follow each pendant's volume of metal (2026-11-10, the author's
 * asking: in proportion to the metal, and to Second Wind's). Second Wind's are
 * worked out from what a pendant costs to have made (see `PRICES` in
 * lib/second-wind.ts); here the metal's part of that cost, the makers'
 * quotes in dollars, is scaled by the pendant's volume against Second Wind's
 * mean, and the rest is Second Wind's own rule unchanged: to euros at 1.145,
 * 12 € shipping and 21% VAT on top, brass and the platings three times that,
 * silver it and 150 € more, gold and platinum it and 500 € more, rounded up to
 * 5 € under 1000 € and to 50 € over it. At a volume of 1 it gives Second
 * Wind's prices exactly. Stainless steel, priced by the author at 50 €, is
 * scaled by the volume alone.
 *
 * The volumes are the OBJ exports' own, in mm³, measured as closed meshes
 * (every edge shared by two faces): Second Wind's seven are 368–675, a mean of
 * `SECOND_WIND_MM3`. The makers' quotes are not quite in proportion to the
 * metal (a part of each is handling), so these are estimates until Sculpteo
 * and Shapeways quote the pieces themselves.
 */
const SECOND_WIND_MM3 = 595.6
const QUOTE_USD = { brass: [22, 28], silver: [66, 86], plated: 53, gold: [1420, 2026], platinum: 2000 }
const STEEL_EUR = 50

function roundUp(eur: number): number {
  return eur < 1000 ? Math.ceil(eur / 5) * 5 : Math.ceil(eur / 50) * 50
}

/** The order panel's metals and prices for a pendant of `mm3` of metal, laid out as Second Wind's. */
function pricesFor(mm3: number): Material[][] {
  const k = mm3 / SECOND_WIND_MM3
  const cost = (usd: number) => (usd * k / 1.145 + 12) * 1.21
  const times3 = (usd: number) => roundUp(3 * cost(usd))
  const plus = (usd: number, eur: number) => roundUp(cost(usd) + eur)
  return [
    [{ metal: "Stainless steel", tone: "steel", price: roundUp(STEEL_EUR * k), made: ["Drawn by hand", "Printed in steel"] }],
    [
      { metal: "Brass", tone: "gold", finish: { Natural: times3(QUOTE_USD.brass[0]), Polished: times3(QUOTE_USD.brass[1]) } },
      {
        metal: "Silver",
        tone: "white",
        finish: { Polished: plus(QUOTE_USD.silver[0], 150), "Mirror Polished": plus(QUOTE_USD.silver[1], 150) },
      },
    ],
    [
      { metal: "Gold-plated brass", label: "Gold-plated", tone: "gold", price: times3(QUOTE_USD.plated) },
      { metal: "Black rhodium-plated brass", label: "Black rhodium", tone: "dark", price: times3(QUOTE_USD.plated) },
    ],
    [
      { metal: "Gold", tone: "gold", karat: { "14K": plus(QUOTE_USD.gold[0], 500), "18K": plus(QUOTE_USD.gold[1], 500) } },
      { metal: "Platinum", tone: "white", price: plus(QUOTE_USD.platinum, 500) },
    ],
  ]
}
/** A pendant's three renders, in the author's order: `[render number, alt text]`. */
const photos = (slug: string, list: [string, string][]): PendantPhoto[] =>
  list.map(([k, alt]) => ({
    src: `/images/body/${slug}/${slug}-${k}.avif`,
    phone: `/images/body/${slug}/${slug}-${k}-phone.avif`,
    thumb: `/images/body/${slug}/${slug}-${k}-thumb.avif`,
    alt,
  }))

export const SATORI: Record<string, Pendant> = {
  "satori-1": {
    name: "Satori I",
    statement: [],
    line: "",
    height: "23 mm",
    model: "/models/satori-1.glb",
    cutout: "/images/body/satori-1-pendant.avif",
    photos: photos("satori-1", [
      ["1", "A render of Satori I in gold, standing on dark stone, seen from the front"],
      ["2", "A render of Satori I in gold on dark stone, turned to its side"],
      ["3", "A render of Satori I in gold on dark stone, turned a little"],
    ]),
    materials: pricesFor(200.7), // mm³
  },
  "satori-2": {
    name: "Satori II",
    statement: [],
    line: "",
    height: "24 mm",
    model: "/models/satori-2.glb",
    cutout: "/images/body/satori-2-pendant.avif",
    photos: photos("satori-2", [
      ["1", "A render of Satori II in gold, standing on dark sand, seen from the front"],
      ["2", "A render of Satori II in gold on dark sand, turned to its side"],
      ["3", "A render of Satori II in gold on dark sand, turned a little"],
    ]),
    materials: pricesFor(273.0), // mm³ (337.2 before the author redrew it symmetric, 2026-11-11)
  },
  "satori-3": {
    name: "Satori III",
    statement: [],
    line: "",
    height: "56 mm",
    model: "/models/satori-3.glb",
    cutout: "/images/body/satori-3-pendant.avif",
    photos: photos("satori-3", [
      ["1", "A render of Satori III in gold, standing on dark veined stone, seen from the front"],
      ["2", "A render of Satori III in gold on dark veined stone, turned to its side"],
      ["3", "A render of Satori III in gold on dark veined stone, turned a little"],
    ]),
    materials: pricesFor(1039.9), // mm³ (1114 before the author reworked the nape, 2026-11-10)
  },
  "satori-4": {
    name: "Satori IV",
    statement: [],
    line: "",
    height: "48 mm",
    model: "/models/satori-4.glb",
    cutout: "/images/body/satori-4-pendant.avif",
    photos: photos("satori-4", [
      ["1", "A render of Satori IV in gold, standing on grey stone, seen from the front"],
      ["2", "A render of Satori IV in gold on grey stone, turned to its side"],
      ["3", "A render of Satori IV in gold on grey stone, turned a little"],
    ]),
    materials: pricesFor(2151.4), // mm³
  },
}

/** The renders /body/satori shows, one under the next, until the SVG presentation. */
export const SATORI_RENDER = (slug: string) => `/images/body/satori/${slug}.avif`


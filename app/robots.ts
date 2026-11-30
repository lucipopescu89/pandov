import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

/**
 * /robots.txt (2026-11-20, the audit: it was a 404). Everything may be read
 * except the hidden page behind the eye, which carries its own noindex too,
 * the temporary Satori workshop, which is a 404 outside development, and the
 * homepage with the doors kept at /homepage-vechi (2026-11-29, noindex too),
 * so it never competes with the homepage.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/seen", "/dev-satori", "/homepage-vechi"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}

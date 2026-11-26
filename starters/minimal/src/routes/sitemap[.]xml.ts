import { createFileRoute } from "@tanstack/react-router"

import { bookingSections } from "@/config/booking"
import { env } from "@/config/env"
import { everyLocale, fromTranslations, type Alternates } from "@/i18n/alternates"
import { isLocale } from "@/i18n/config"
import { listOfferings } from "@/lib/catalog"
import { servos } from "@/lib/servos-client"
import { client } from "@/sanity/lib/client"
import { SITEMAP_QUERY } from "@/sanity/queries"

/** One address, plus the same page in the other languages (hreflang). */
interface Entry {
  path: string
  alternates: Alternates
  lastModified?: string | null
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () =>
        new Response(render(await collect()), {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        }),
    },
  },
})

async function collect(): Promise<Entry[]> {
  const [{ homes, pages }, offerings] = await Promise.all([
    client.fetch(SITEMAP_QUERY),
    Promise.all(
      bookingSections.map(async (section) => ({
        section,
        // A section that fails to load is left out. The rest of the sitemap still works.
        ids: (await listOfferings(servos, section).catch(() => [])).map((entry) => entry.id),
      })),
    ),
  ])

  const homeAlternates: Alternates = {}
  for (const home of homes) if (isLocale(home.language)) homeAlternates[home.language] = `/${home.language}`
  const homeUpdated = homes
    .map((home) => home._updatedAt)
    .toSorted()
    .at(-1)

  return [
    ...sameEverywhere(homeAlternates, homeUpdated),
    ...pages.flatMap((page) => {
      if (!isLocale(page.language) || !page.slug) return []
      const path = `/${page.language}/${page.slug}`
      return [
        {
          path,
          alternates: { ...fromTranslations(page.translations), [page.language]: path },
          lastModified: page._updatedAt,
        },
      ]
    }),
    ...sameEverywhere(everyLocale("/book")),
    ...bookingSections.flatMap((section) => sameEverywhere(everyLocale(`/book/${section}`))),
    ...offerings.flatMap(({ section, ids }) =>
      ids.flatMap((id) => sameEverywhere(everyLocale(`/book/${section}/${id}`))),
    ),
  ]
}

/** A page that has the same path in every language gets one entry per language. */
function sameEverywhere(alternates: Alternates, lastModified?: string | null): Entry[] {
  return Object.values(alternates)
    .filter((path): path is string => Boolean(path))
    .map((path) => ({ path, alternates, lastModified }))
}

function render(entries: Entry[]) {
  const urls = entries.map(({ path, alternates, lastModified }) => {
    const links = Object.entries(alternates).map(
      ([locale, href]) => `    <xhtml:link rel="alternate" hreflang="${locale}" href="${xml(env.siteUrl + href)}"/>`,
    )
    return [
      "  <url>",
      `    <loc>${xml(env.siteUrl + path)}</loc>`,
      lastModified ? `    <lastmod>${lastModified}</lastmod>` : null,
      ...links,
      "  </url>",
    ]
      .filter(Boolean)
      .join("\n")
  })

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">`,
    ...urls,
    "</urlset>",
    "",
  ].join("\n")
}

function xml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

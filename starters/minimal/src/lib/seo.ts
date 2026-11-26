import type { LayoutData } from "@/components/site/layout-types"
import { env } from "@/config/env"
import type { Alternates } from "@/i18n/alternates"
import { languageOf, type Locale } from "@/i18n/config"
import { urlFor, type SanityImageSource } from "@/sanity/lib/image"

interface SeoInput {
  locale: Locale
  /** The page's path, including the language: `/en/about`. */
  path: string
  /** The full title, as it should appear in the tab and in search results. */
  title: string
  description?: string | null
  /** A Sanity image, or a full image address (SERVOS photos). */
  image?: SanityImageSource | string | null
  /** The same page in other languages. Becomes hreflang links. */
  alternates?: Alternates
  siteName?: string | null
  /** schema.org data for the page. */
  jsonLd?: Record<string, unknown>
}

function imageUrl(image: SeoInput["image"]) {
  if (!image) return undefined
  if (typeof image === "string") return image
  if (typeof image === "object" && "asset" in image && !image.asset) return undefined
  return urlFor(image).width(1200).height(630).fit("crop").url()
}

/**
 * Everything a page puts in <head>: title, description, share card, canonical and hreflang.
 * Use it in every route's `head()`.
 */
export function seoHead(input: SeoInput) {
  const url = `${env.siteUrl}${input.path}`
  const image = imageUrl(input.image)
  const description = input.description ?? undefined

  const meta = compact([
    { title: input.title },
    description && { name: "description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:title", content: input.title },
    description && { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:locale", content: languageOf(input.locale).intl.replace("-", "_") },
    input.siteName && { property: "og:site_name", content: input.siteName },
    image && { property: "og:image", content: image },
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
  ])

  const alternates = Object.entries(input.alternates ?? {})
  const links = [
    { rel: "canonical", href: url },
    ...alternates.map(([locale, path]) => ({
      rel: "alternate",
      hrefLang: locale,
      href: `${env.siteUrl}${path}`,
    })),
    // The site root picks a language for the visitor.
    ...(alternates.length > 1 ? [{ rel: "alternate", hrefLang: "x-default", href: `${env.siteUrl}/` }] : []),
  ]

  const scripts = input.jsonLd
    ? [
        {
          type: "application/ld+json",
          children: JSON.stringify({ "@context": "https://schema.org", url, ...input.jsonLd }),
        },
      ]
    : []

  return { meta, links, scripts }
}

/** Drops the tags that were left out (`false`, `""`, `null`, `undefined`). */
function compact<T>(items: (T | false | "" | null | undefined)[]): T[] {
  return items.filter((item): item is T => Boolean(item))
}

/** The `$locale` layout's data, for child routes' `head()`. */
export function layoutFrom(matches: { routeId: string; loaderData?: unknown }[]) {
  const match = matches.find((candidate) => candidate.routeId === "/$locale")
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the "/$locale" loader returns { layout }. Typing `matches` from the route tree here makes the route types circular.
  return (match?.loaderData as { layout?: LayoutData } | undefined)?.layout
}

/** "Page · Site", or the site name alone. */
export function titleWith(page: string | null | undefined, siteName: string | null | undefined) {
  return [page, siteName].filter(Boolean).join(" · ")
}

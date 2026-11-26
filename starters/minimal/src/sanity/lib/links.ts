import { isBookingSection } from "@/config/booking"
import type { Locale } from "@/i18n/config"

export interface LinkTarget {
  kind?: string | null
  url?: string | null
  booking?: { section?: string | null; id?: string | null } | null
  page?: { _type?: string | null; language?: string | null; slug?: string | null } | null
}

/**
 * The address a Sanity link points to.
 * Pages link within their own language. Booking links go to the SERVOS kit pages.
 */
export function resolveHref(link: LinkTarget, locale: Locale): string | undefined {
  switch (link.kind) {
    case "url":
      return link.url ?? undefined
    case "booking": {
      const section = link.booking?.section
      if (!isBookingSection(section)) return `/${locale}/book`
      return link.booking?.id ? `/${locale}/book/${section}/${link.booking.id}` : `/${locale}/book/${section}`
    }
    case "page": {
      const language = link.page?.language ?? locale
      if (link.page?._type === "page" && link.page.slug) return `/${language}/${link.page.slug}`
      return `/${language}`
    }
    default:
      return undefined
  }
}

export function isExternal(href: string) {
  return /^(https?:)?\/\//.test(href) || href.startsWith("mailto:") || href.startsWith("tel:")
}

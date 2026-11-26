/**
 * The SERVOS booking sections this site shows, in menu order.
 * Remove a section here to hide it everywhere: routes, Studio choices and the sitemap.
 * Each section must also have pages in `src/components/booking/pages.tsx`.
 *
 * Keep this file free of `@/` imports: Studio loads it too.
 */
export const bookingSections = ["stays", "experiences", "events", "passes", "packages"] as const

export type BookingSection = (typeof bookingSections)[number]

/** Section names in Studio. The site uses the SERVOS kit's own translated names. */
export const bookingSectionTitles: Record<BookingSection, string> = {
  stays: "Stays",
  experiences: "Experiences",
  events: "Events",
  passes: "Passes",
  packages: "Packages",
}

export function isBookingSection(value: unknown): value is BookingSection {
  return typeof value === "string" && (bookingSections as readonly string[]).includes(value)
}

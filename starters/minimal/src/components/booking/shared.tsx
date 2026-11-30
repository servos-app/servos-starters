import { useOrganization, useServos, venueAddress, type Accommodation } from "@servos/react"
import { ArrowUpRight } from "lucide-react"

import { useBooking } from "@/components/servos/booking-provider"
import type { FaqItem } from "@/components/site/faq"
import type { Tile } from "@/components/site/offering-tile"
import { useMessages } from "@/i18n/use-locale"
import type { ImageData, ModuleData } from "@/modules/types"

import type { DetailRow } from "./offering-detail"

/**
 * What an editor adds to an offering in Studio (the synced `offering` document).
 * Every field is optional: without a document the page shows the SERVOS data alone.
 */
export interface OfferingContent {
  intro?: string | null
  amenities?: { _key: string; text?: string | null }[] | null
  photos?: (ImageData & { _key: string })[] | null
  quote?: { text?: string | null; source?: string | null } | null
  faq?: { _key: string; question?: string | null; answer?: string | null }[] | null
  modules?: ModuleData[] | null
}

/** The editor's amenities as fact rows, before the SERVOS facts. */
export function amenityRows(content: OfferingContent | null | undefined): DetailRow[] {
  return (content?.amenities ?? [])
    .filter((amenity) => amenity.text)
    .map((amenity) => ({ key: amenity._key, text: amenity.text ?? "" }))
}

/** Drops a text row that says the same as an earlier one, for example an amenity that SERVOS also lists. */
export function uniqueRows(rows: DetailRow[]): DetailRow[] {
  const seen = new Set<string>()
  return rows.filter((row) => {
    if (row.label || typeof row.text !== "string") return true
    const text = row.text.trim().toLowerCase()
    if (seen.has(text)) return false
    seen.add(text)
    return true
  })
}

/** The editor's questions, then the ones every offering page has. */
export function faqFrom(content: OfferingContent | null | undefined, standard: (FaqItem | null)[]): FaqItem[] {
  const own = (content?.faq ?? [])
    .filter((item) => item.question && item.answer)
    .map((item) => ({ key: item._key, question: item.question ?? "", answer: item.answer ?? "" }))
  return [...own, ...standard.filter((item): item is FaqItem => item !== null)]
}

/** "Getting here": the venue's address and a directions link, from SERVOS. */
export function useGettingHere(): FaqItem | null {
  const { locale } = useServos()
  const messages = useMessages()
  const strings = useBooking().strings.offerings
  const { organization } = useOrganization()
  if (!organization) return null

  const { street, locality, directionsUrl } = venueAddress(organization, locale)
  if (!street && !locality) return null

  return {
    key: "getting-here",
    question: messages.booking.gettingHere,
    answer: (
      <>
        <address className="not-italic">
          {street && <span className="block">{street}</span>}
          {locality && <span className="block">{locality}</span>}
        </address>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 text-small link-underline"
        >
          {strings.directionsTo(organization.name)}
          <ArrowUpRight aria-hidden className="size-4" strokeWidth={1} />
        </a>
      </>
    ),
  }
}

/** Other rooms as tiles, for the grey band at the bottom of a page. */
export function useStayTiles(accommodations: Accommodation[] | undefined, except?: string): Tile[] {
  const { routes } = useBooking()
  return (accommodations ?? [])
    .filter((accommodation) => accommodation.public_id !== except)
    .slice(0, 8)
    .map((accommodation) => ({
      id: accommodation.public_id,
      href: routes.stay(accommodation.public_id),
      name: accommodation.name,
      text: accommodation.short_description,
      image: accommodation.medias[0]?.display_url,
    }))
}

/** The page while its offering loads: a dark photo box and grey lines where the text will be. */
export function DetailSkeleton() {
  return (
    <div aria-hidden className="pb-24">
      <div data-header-tone="dark" className="-mt-(--header-height) h-[min(82svh,60rem)] bg-night" />
      <div className="split container gap-y-grid pt-12 md:pt-16">
        <div className="h-16 w-3/4 bg-secondary" />
        <div className="h-24 bg-secondary" />
      </div>
    </div>
  )
}

/** The page when its offering could not load. */
export function DetailError({ message }: { message: string }) {
  return <p className="container pt-16 pb-24 text-body md:pt-24">{message}</p>
}

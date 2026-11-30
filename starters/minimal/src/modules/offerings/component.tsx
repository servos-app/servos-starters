import { formatDay, useAccommodations, useEvents, usePackages, usePasses, useServices } from "@servos/react"

import { useBooking } from "@/components/servos/booking-provider"
import { type ServosRoutes } from "@/components/servos/routes"
import { ButtonLink } from "@/components/site/href-link"
import { OfferingTile, type Tile } from "@/components/site/offering-tile"
import { ScrollRow } from "@/components/ui/scroll-row"
import { SectionHeading } from "@/components/ui/section-heading"
import { isBookingSection, type BookingSection } from "@/config/booking"
import { languageOf } from "@/i18n/config"
import { useLocale, useMessages } from "@/i18n/use-locale"

import type { ModuleProps } from "../types"

type Selection = { pick: string[]; limit: number }
type CatalogRecord = {
  public_id: string
  name: string
  short_description?: string | null
  description?: string | null
  medias: { display_url: string }[]
}

/** The picked offerings in the picked order, or the first `limit` ones. */
function select<T extends { public_id: string }>(records: T[] | undefined, { pick, limit }: Selection) {
  if (!records) return undefined
  if (pick.length === 0) return records.slice(0, limit)
  return pick.flatMap((id) => records.filter((record) => record.public_id === id))
}

function tile(record: CatalogRecord, href: string, label?: string): Tile {
  return {
    id: record.public_id,
    href,
    name: record.name,
    text: record.short_description || record.description,
    label,
    image: record.medias[0]?.display_url,
  }
}

/**
 * Each section has its own small component, so each calls its own kit hook and hooks never
 * run conditionally. Rooms and packages are wide tiles; the rest are tall.
 */
const sections: Record<BookingSection, (props: Selection & { routes: ServosRoutes }) => Tile[] | undefined> = {
  stays: function useStays({ routes, ...selection }) {
    return select(useAccommodations().accommodations, selection)?.map((r) => tile(r, routes.stay(r.public_id)))
  },
  packages: function usePackageTiles({ routes, ...selection }) {
    return select(usePackages().packages, selection)?.map((r) => tile(r, routes.package(r.public_id)))
  },
  experiences: function useExperiences({ routes, ...selection }) {
    return select(useServices().services, selection)?.map((r) => tile(r, routes.experience(r.public_id)))
  },
  passes: function usePassTiles({ routes, ...selection }) {
    return select(usePasses().passes, selection)?.map((r) => tile(r, routes.pass(r.public_id)))
  },
  events: function useEventTiles({ routes, ...selection }) {
    const locale = languageOf(useLocale()).intl
    return select(useEvents().events, selection)?.map((r) =>
      tile(r, routes.event(r.public_id), formatDay(r.dtstart.slice(0, 10), locale, { day: "numeric", month: "long" })),
    )
  },
}

const WIDE = new Set<BookingSection>(["stays", "packages"])

export function Offerings({ heading, section, pick, limit }: ModuleProps<"module.offerings">) {
  if (!isBookingSection(section)) return null
  return <OfferingRow heading={heading} section={section} selection={{ pick: pick ?? [], limit: limit ?? 6 }} />
}

export function OfferingRow({
  heading,
  section,
  selection,
}: {
  heading: string | null
  section: BookingSection
  selection: Selection
}) {
  const { routes } = useBooking()
  const messages = useMessages()
  const tiles = sections[section]({ ...selection, routes })
  const wide = WIDE.has(section)
  const sectionHref = {
    stays: routes.stays,
    experiences: routes.experiences,
    events: routes.events,
    passes: routes.passes,
    packages: routes.packages,
  }[section]()

  return (
    <section>
      <SectionHeading
        title={heading}
        action={<ButtonLink href={sectionHref}>{messages.offerings.seeAll}</ButtonLink>}
        className="container"
      />
      {tiles ? (
        tiles.length > 0 && (
          <ScrollRow
            perView={wide ? 3 : 4}
            previousLabel={messages.offerings.previous}
            nextLabel={messages.offerings.next}
          >
            {tiles.map((item) => (
              <OfferingTile key={item.id} tile={item} wide={wide} />
            ))}
          </ScrollRow>
        )
      ) : (
        <div className="container grid grid-cols-2 gap-grid lg:grid-cols-3" aria-hidden>
          {[0, 1, 2].map((n) => (
            <div key={n} className={wide ? "aspect-4/3 bg-secondary" : "aspect-4/5 bg-secondary"} />
          ))}
        </div>
      )}
    </section>
  )
}

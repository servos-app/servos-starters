import { staySearchFromQuery } from "@servos/react"
import { useLocation } from "@tanstack/react-router"
import type { ComponentType } from "react"

import type { BookingSection } from "@/config/booking"

import { EventDetail, EventsIndex } from "./events"
import { ExperienceDetail, ExperiencesIndex } from "./experiences"
import { PackageDetail, PackagesIndex } from "./packages"
import { PassDetail, PassesIndex } from "./passes"
import type { OfferingContent } from "./shared"
import { StayDetail, StaysIndex } from "./stays"

/** The stay search lives in the query string. A new search draws a fresh list. */
function useStaySearchFromUrl() {
  const searchStr = useLocation({ select: (location) => location.searchStr })
  return { searchStr, search: staySearchFromQuery(new URLSearchParams(searchStr)) }
}

function Stays() {
  const { searchStr, search } = useStaySearchFromUrl()
  return <StaysIndex key={searchStr} initialSearch={search} />
}

function Stay({ id, content }: DetailProps) {
  const { search } = useStaySearchFromUrl()
  return <StayDetail id={id} initialSearch={search} content={content} />
}

interface DetailProps {
  id: string
  /** The editor's content for this offering from Sanity, if there is any. */
  content?: OfferingContent | null
}

interface BookingPages {
  /** The list page: /<locale>/book/<section> */
  List: ComponentType
  /** The detail page: /<locale>/book/<section>/<id> */
  Detail: ComponentType<DetailProps>
  /** The section's name in the SERVOS kit's own strings, for page titles. */
  title: "stay" | "experiences" | "events" | "passes" | "packages"
  /** schema.org type for the detail page's structured data. */
  schemaType: string
}

/**
 * Which component draws each booking section. The pages live in `src/components/booking/`
 * and are this site's own; the SERVOS kit gives them data hooks and booking widgets only.
 */
export const bookingPages: Record<BookingSection, BookingPages> = {
  stays: { List: Stays, Detail: Stay, title: "stay", schemaType: "HotelRoom" },
  experiences: { List: ExperiencesIndex, Detail: ExperienceDetail, title: "experiences", schemaType: "Service" },
  events: { List: EventsIndex, Detail: EventDetail, title: "events", schemaType: "Event" },
  passes: { List: PassesIndex, Detail: PassDetail, title: "passes", schemaType: "Product" },
  packages: { List: PackagesIndex, Detail: PackageDetail, title: "packages", schemaType: "Product" },
}

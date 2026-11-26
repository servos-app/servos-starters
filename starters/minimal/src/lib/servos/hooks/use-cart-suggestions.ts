import { addDays, format, parseISO } from "date-fns"
import { DATE_PARAM_FORMAT } from "../lib/dates"
import { useServos } from "../provider"
import { useAccommodations } from "./use-accommodations"
import { useEvents, useServices } from "./use-catalog"
import { dayKeyIn } from "../lib/venue-day"
import { useCartVisit, type CartVisit } from "./use-cart-visit"

const LIMIT = 3
const MAX_SUGGESTED_NIGHTS = 3

function stayNightFor(visit: CartVisit) {
  const nights = Math.min(visit.dayKeys.length, MAX_SUGGESTED_NIGHTS)
  const spansVisit = visit.dayKeys.length <= MAX_SUGGESTED_NIGHTS

  return {
    checkIn: visit.startDate,
    checkOut: format(
      addDays(parseISO(visit.startDate), spansVisit ? nights : 1),
      DATE_PARAM_FORMAT,
    ),
  }
}

export function useCartSuggestions() {
  const { cart, timeZone } = useServos()
  const visit = useCartVisit()
  const { events: upcoming } = useEvents()
  const { services: allServices } = useServices()
  const { accommodations } = useAccommodations()

  const ticketedEventIds = new Set(
    (cart?.items ?? []).filter((item) => item.kind === "ticket").map((item) => item.event_id),
  )

  const events = visit
    ? (upcoming ?? [])
        .filter(
          (event) =>
            dayKeyIn(event.dtstart, timeZone) <= visit.endDate &&
            dayKeyIn(event.dtend, timeZone) >= visit.startDate &&
            !ticketedEventIds.has(event.public_id),
        )
        .slice(0, LIMIT)
    : []
  const services = visit ? (allServices ?? []).slice(0, LIMIT) : []
  const stays =
    visit && !visit.hasStay
      ? [...(accommodations ?? [])]
          .sort((a, b) => a.base_rate.cents - b.base_rate.cents)
          .slice(0, LIMIT)
      : []

  return {
    visit,
    events,
    services,
    stays,
    stayNight: visit && !visit.hasStay ? stayNightFor(visit) : null,
    count: events.length + services.length + (stays.length > 0 ? 1 : 0),
  }
}

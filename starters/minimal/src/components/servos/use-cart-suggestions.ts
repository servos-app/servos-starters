import {
  dayKeyIn,
  toDateParam,
  useAccommodations,
  useCart,
  useCartVisit,
  useEvents,
  useServices,
  useServos,
  type CartVisit,
} from "@servos/react"
import { addDays, parseISO } from "date-fns"

const LIMIT = 3
const MAX_SUGGESTED_NIGHTS = 3

function stayNightFor(visit: CartVisit) {
  const nights = Math.min(visit.dayKeys.length, MAX_SUGGESTED_NIGHTS)
  const spansVisit = visit.dayKeys.length <= MAX_SUGGESTED_NIGHTS

  return {
    checkIn: visit.startDate,
    checkOut: toDateParam(addDays(parseISO(visit.startDate), spansVisit ? nights : 1)),
  }
}

export function useCartSuggestions() {
  const { timeZone } = useServos()
  const { cart } = useCart()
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
      ? (accommodations ?? []).toSorted((a, b) => a.base_rate.cents - b.base_rate.cents).slice(0, LIMIT)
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

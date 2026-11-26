import { eachDayOfInterval, format, parseISO } from "date-fns"
import { DATE_PARAM_FORMAT } from "../lib/dates"
import { useServos } from "../provider"
import type { CartItem } from "../types"
import { dayKeyIn } from "../lib/venue-day"

export interface CartVisit {
  startDate: string
  endDate: string
  guests: number
  hasStay: boolean
  dayKeys: string[]
}

function partySize(item: CartItem) {
  if (item.kind === "stay") return item.occupancy?.adults ?? 1
  if (item.kind === "booking") return item.guest_count ?? 1
  if (item.kind === "ticket") return item.quantity
  return 1
}

export function useCartVisit(): CartVisit | null {
  const { cart, timeZone } = useServos()
  const items = cart?.items ?? []
  const stay = items.find((item) => item.kind === "stay")
  const dates = stay
    ? [stay.check_in_date, stay.check_out_date]
    : items.map((item) => item.starts_at && dayKeyIn(item.starts_at, timeZone))
  const dayKeys = dates.filter((date): date is string => Boolean(date)).sort()
  if (dayKeys.length === 0) return null

  const startDate = dayKeys[0]
  const endDate = dayKeys[dayKeys.length - 1]

  return {
    startDate,
    endDate,
    guests: Math.max(...(stay ? [stay] : items).map(partySize), 1),
    hasStay: Boolean(stay),
    dayKeys: eachDayOfInterval({ start: parseISO(startDate), end: parseISO(endDate) }).map(
      (day) => format(day, DATE_PARAM_FORMAT),
    ),
  }
}

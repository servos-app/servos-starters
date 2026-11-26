import { useServos } from "../provider"
import { calendarDate, venueToday } from "../lib/venue-day"

export function useVenueToday() {
  const key = venueToday(useServos().timeZone)
  return { key, date: calendarDate(key) }
}

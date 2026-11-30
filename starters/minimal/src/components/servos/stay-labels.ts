import {
  appliedRange,
  formatDayRange,
  type Accommodation,
  type Guests,
  type StaySearchParams,
  type StayUnavailableReason,
  type useStayDates,
} from "@servos/react"
import { differenceInCalendarDays } from "date-fns"

import type { SearchStrings } from "@/components/servos/strings/search"
import type { StayStrings } from "@/components/servos/strings/stays"

export function stayDatesLabel(value: StaySearchParams, locale: string, strings: SearchStrings) {
  const applied = appliedRange(value)
  if (!applied?.from || !applied.to) return undefined

  const range = formatDayRange(value.checkIn, value.checkOut, locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
  })
  return `${range} · ${strings.nights(differenceInCalendarDays(applied.to, applied.from))}`
}

export function guestsLabel(guests: Guests, strings: SearchStrings) {
  return [
    strings.adultCount(guests.adults),
    guests.children > 0 && strings.childCount(guests.children),
    guests.infants > 0 && strings.infantCount(guests.infants),
  ]
    .filter(Boolean)
    .join(", ")
}

export function stayUnavailableText(reason: StayUnavailableReason, accommodation: Accommodation, strings: StayStrings) {
  switch (reason) {
    case "too_many_guests":
      return strings.forGuestsOnly(accommodation.capacity)
    case "too_few_nights":
      return strings.minimumNights(accommodation.min_stay_nights)
    case "too_many_nights":
      return strings.maximumNights(accommodation.max_stay_nights ?? 0)
    case "not_available":
      return strings.notAvailable
  }
}

type StayDates = ReturnType<typeof useStayDates>

export function stayDatesHint(dates: StayDates, strings: SearchStrings) {
  if (!dates.checkIn) return strings.chooseCheckIn
  if (dates.minNights && dates.minNights > 1) return strings.chooseCheckOutMinimum(dates.minNights)
  return strings.chooseCheckOut
}

export function stayCalendarProps(dates: StayDates) {
  return {
    mode: "range" as const,
    min: 1,
    weekStartsOn: 1 as const,
    showOutsideDays: false,
    selected: dates.draft,
    disabled: dates.isUnavailable,
    modifiers: { soldOut: dates.isSoldOut },
  }
}

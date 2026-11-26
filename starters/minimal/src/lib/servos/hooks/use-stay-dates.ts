import { useState } from "react"
import { addMonths, differenceInCalendarDays, format, parseISO } from "date-fns"
import { DATE_PARAM_FORMAT, formatDayRange } from "../lib/dates"
import { useServos } from "../provider"
import type { Locale } from "../strings"
import type { SearchStrings } from "../strings/search"
import type { Guests, StaySearchParams } from "../types"
import { useBookableDates } from "./use-bookable-dates"
import { useVenueToday } from "./use-venue-today"

export interface DayRange {
  from: Date | undefined
  to?: Date | undefined
}

export function toDateParam(date: Date) {
  return format(date, DATE_PARAM_FORMAT)
}

export function appliedRange(value: StaySearchParams): DayRange | undefined {
  if (!value.checkIn || !value.checkOut) return undefined

  return { from: parseISO(value.checkIn), to: parseISO(value.checkOut) }
}

export function completeRange(range: DayRange | undefined) {
  if (!range?.from || !range.to || range.from >= range.to) return null

  return { checkIn: toDateParam(range.from), checkOut: toDateParam(range.to) }
}

export function stayDatesLabel(value: StaySearchParams, locale: Locale, strings: SearchStrings) {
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

export function useStayDates({
  value,
  accommodationId,
  enabled,
  month,
  monthCount,
  loadsAhead,
}: {
  value: StaySearchParams
  accommodationId?: string
  enabled: boolean
  month: Date
  monthCount: number
  loadsAhead: number
}) {
  const { strings } = useServos()
  const today = useVenueToday()
  const applied = appliedRange(value)
  const [draft, setDraft] = useState<DayRange | undefined>(applied)
  const query = { monthCount, guests: value, accommodationId }
  const bookableDates = {
    ...useBookableDates({ ...query, month, enabled }),
    ...useBookableDates({
      ...query,
      month: addMonths(month, monthCount),
      enabled: enabled && loadsAhead >= 1,
    }),
    ...useBookableDates({
      ...query,
      month: addMonths(month, monthCount * 2),
      enabled: enabled && loadsAhead >= 2,
    }),
    ...useBookableDates({
      ...query,
      month: addMonths(month, monthCount * 3),
      enabled: enabled && loadsAhead >= 2,
    }),
  }
  const checkIn = draft?.from && !draft.to ? draft.from : undefined
  const checkInDay = checkIn && bookableDates[toDateParam(checkIn)]

  const isUnavailable = (date: Date) => {
    if (checkIn && date > checkIn) {
      if (!checkInDay) return false

      const nights = differenceInCalendarDays(date, checkIn)
      return nights < checkInDay.minNights || nights > checkInDay.maxNights
    }

    return bookableDates[toDateParam(date)]?.maxNights === 0
  }

  const isSoldOut = (date: Date) =>
    isUnavailable(date) && bookableDates[toDateParam(date)]?.maxNights === 0

  const select = (range: DayRange | undefined, triggerDate: Date) => {
    const isComplete = Boolean(draft?.from && draft.to)
    const startsOver = isComplete || Boolean(checkIn && triggerDate <= checkIn)
    const next = startsOver ? { from: triggerDate, to: undefined } : range
    setDraft(next)
    return next
  }

  return {
    draft,
    reset: () => setDraft(applied),
    select,
    hint: !checkIn
      ? strings.search.chooseCheckIn
      : checkInDay && checkInDay.minNights > 1
        ? strings.search.chooseCheckOutMinimum(checkInDay.minNights)
        : strings.search.chooseCheckOut,
    calendar: {
      mode: "range" as const,
      min: 1,
      weekStartsOn: 1 as const,
      showOutsideDays: false,
      selected: draft,
      disabled: [{ before: today.date }, isUnavailable],
      modifiers: { soldOut: isSoldOut },
    },
  }
}

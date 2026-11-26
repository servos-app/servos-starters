import { useEffect, useState } from "react"
import { addMonths, endOfMonth, format, max, startOfMonth } from "date-fns"
import { DATE_PARAM_FORMAT } from "../lib/dates"
import { useServos } from "../provider"
import type { Guests } from "../types"
import { useVenueToday } from "./use-venue-today"

export interface BookableDate {
  date: string
  minNights: number
  maxNights: number
}

type BookableDates = Record<string, BookableDate>

export function useBookableDates({
  month,
  monthCount,
  guests,
  accommodationId,
  enabled,
}: {
  month: Date
  monthCount: number
  guests: Guests
  accommodationId?: string
  enabled: boolean
}) {
  const { client } = useServos()
  const today = useVenueToday()
  const scope = [
    accommodationId,
    guests.adults,
    guests.children,
    guests.infants,
  ].join(":")
  const [loaded, setLoaded] = useState<{ scope: string; dates: BookableDates }>(
    { scope, dates: {} },
  )
  const lastDay = endOfMonth(addMonths(month, monthCount - 1))
  const startDate = format(
    max([startOfMonth(month), today.date]),
    DATE_PARAM_FORMAT,
  )
  const endDate = format(lastDay, DATE_PARAM_FORMAT)

  useEffect(() => {
    if (!enabled || startDate > endDate) return

    let cancelled = false

    client
      .availabilityDates({
        startDate,
        endDate,
        guests: {
          adults: guests.adults,
          children: guests.children,
          infants: guests.infants,
        },
        accommodationIds: accommodationId ? [accommodationId] : undefined,
      })
      .then((days) => {
        if (cancelled) return

        const fetched = Object.fromEntries(
          days
            .filter((day) => typeof day.min_nights === "number")
            .map((day) => [
              day.date,
              {
                date: day.date,
                minNights: day.min_nights ?? 0,
                maxNights: day.max_nights ?? 0,
              },
            ]),
        )
        setLoaded((current) => ({
          scope,
          dates:
            current.scope === scope
              ? { ...current.dates, ...fetched }
              : fetched,
        }))
      })
      .catch((error: unknown) => console.error(error))

    return () => {
      cancelled = true
    }
  }, [
    client,
    enabled,
    startDate,
    endDate,
    scope,
    accommodationId,
    guests.adults,
    guests.children,
    guests.infants,
  ])

  return loaded.scope === scope ? loaded.dates : {}
}

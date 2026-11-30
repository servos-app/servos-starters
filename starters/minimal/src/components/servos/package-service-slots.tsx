import {
  formatDay,
  formatMoment,
  useServiceAvailability,
  useServos,
  type PackageComponent,
  type PackageOption,
} from "@servos/react"
import { useState } from "react"

import { useBooking } from "@/components/servos/booking-provider"
import { LOW_CAPACITY } from "@/components/servos/suggestion-row"
import { cn } from "@/lib/utils"

/* An outline pill, like the outline button. Selected fills with ink. */
const PILL =
  "text-small rounded-button border border-foreground whitespace-nowrap tabular-nums select-none outline-none transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[selected=false]:hover:bg-foreground/5 data-[selected=true]:bg-foreground data-[selected=true]:text-background motion-reduce:transition-colors motion-reduce:active:scale-100"
const DAY_LABEL = { weekday: "short", day: "numeric" } as const
const FULL_DAY_LABEL = {
  weekday: "long",
  day: "numeric",
  month: "long",
} as const

export const packageTimeId = (component: PackageComponent) => `servos-package-time-${component.public_id}`
const TIME_LABEL = { hour: "2-digit", minute: "2-digit" } as const

export function PackageServiceSlots({
  component,
  option,
  startDate,
  endDate,
  seats,
  showDay,
  value,
  onChange,
}: {
  component: PackageComponent
  option: PackageOption
  startDate: string
  endDate: string
  seats?: number
  showDay: boolean
  value?: string
  onChange: (startsAt: string | undefined) => void
}) {
  const { locale, timeZone } = useServos()
  const { strings: allStrings } = useBooking()
  const strings = allStrings.packages
  const availability = useServiceAvailability({
    serviceId: option.service_id ?? undefined,
    variantId: option.service_variant_id ?? undefined,
    startDate,
    endDate,
    seats,
  })
  const days = (availability.dates ?? []).filter((day) => day.available)
  const [chosenDay, setChosenDay] = useState<string>()
  const day = days.find((candidate) => candidate.date === chosenDay) ?? days[0]
  const slots = day?.slots.filter((slot) => slot.available) ?? []

  return (
    <section id={packageTimeId(component)} aria-label={strings.timeFor(option.name)} className="flex flex-col gap-4">
      {availability.error && <p className="text-small text-destructive">{strings.couldNotLoadTimes}</p>}
      {availability.dates && days.length === 0 && (
        <p className="text-small text-muted-foreground">{strings.noTimesLeft}</p>
      )}
      {showDay && days.length === 1 && day && (
        <p className="text-micro text-muted-foreground">{formatDay(day.date, locale, FULL_DAY_LABEL)}</p>
      )}
      {days.length > 1 && (
        <div className="-mx-1 flex scrollbar-none gap-2 overflow-x-auto p-1">
          {days.map((candidate) => (
            <button
              key={candidate.date}
              type="button"
              data-selected={candidate.date === day?.date}
              onClick={() => setChosenDay(candidate.date)}
              className={cn(PILL, "h-9 shrink-0 px-4")}
            >
              {formatDay(candidate.date, locale, DAY_LABEL)}
            </button>
          ))}
        </div>
      )}
      {slots.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {slots.map((slot) => (
            <button
              key={slot.starts_at}
              type="button"
              data-selected={slot.starts_at === value}
              onClick={() => onChange(slot.starts_at === value ? undefined : slot.starts_at)}
              className={cn(PILL, "flex min-h-9 flex-col items-center justify-center px-2 py-1.5")}
            >
              {formatMoment(slot.starts_at, locale, timeZone, TIME_LABEL)}
              {option.party_seats && slot.available_capacity <= LOW_CAPACITY && (
                <span className="text-micro opacity-60">{allStrings.cart.left(slot.available_capacity)}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

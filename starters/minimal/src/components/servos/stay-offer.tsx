import { formatMoment, useServos, type Accommodation, type StayOfferState } from "@servos/react"

import { useBooking } from "@/components/servos/booking-provider"
import { stayUnavailableText } from "@/components/servos/stay-labels"
import { Button } from "@/components/ui/button"
import { Price } from "@/components/ui/price"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

const SCARCE_ROOMS = 2

/**
 * The price and the add button for one stay, in each state: searching, available,
 * unavailable, or no dates yet. Lists and booking panels both use it.
 */
export function StayOffer({
  accommodation,
  offerState,
  isSearching,
  isAdding,
  onAdd,
  onChooseDates,
  prominent = false,
  className,
}: {
  accommodation: Accommodation
  offerState: StayOfferState
  isSearching: boolean
  isAdding: boolean
  onAdd: () => void
  onChooseDates?: () => void
  prominent?: boolean
  className?: string
}) {
  const { locale, timeZone } = useServos()
  const { strings: allStrings } = useBooking()
  const strings = allStrings.stays

  if (isSearching) {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-3 h-10.5 w-full rounded-button md:w-36" />
      </div>
    )
  }

  if (offerState.status === "available") {
    const {
      free_cancellation_until: freeCancellationUntil,
      nightly_average: nightlyAverage,
      nights,
      rooms_left: roomsLeft,
      total,
    } = offerState.offer

    return (
      <div className={cn("flex flex-col gap-1", className)}>
        <p className="whitespace-nowrap tabular-nums">
          <span className="text-small text-muted-foreground">{strings.nights(nights ?? 0)} </span>
          <span className={prominent ? "text-heading" : "text-body"}>{total?.formatted}</span>
        </p>
        {nights !== 1 && (
          <p className="text-small whitespace-nowrap text-muted-foreground tabular-nums">
            {strings.averagePerNight(nightlyAverage?.formatted ?? "")}
          </p>
        )}
        <Button
          type="button"
          variant="default"
          className="relative z-10 mt-3 w-full md:w-auto md:self-start"
          onClick={onAdd}
          disabled={isAdding}
          aria-label={strings.addToCartLabel(accommodation.name)}
        >
          {isAdding ? strings.adding : strings.addToCart}
        </Button>
        {freeCancellationUntil && (
          <p className="pt-2 text-small">
            {strings.freeCancellationUntil(
              formatMoment(freeCancellationUntil, locale, timeZone, {
                weekday: "short",
                day: "numeric",
                month: "short",
              }),
            )}
          </p>
        )}
        {roomsLeft <= SCARCE_ROOMS && (
          <p className="flex items-center gap-2 pt-1 text-small">
            <span className="size-1.5 shrink-0 rounded-full bg-foreground" />
            {strings.onlyLeft(roomsLeft)}
          </p>
        )}
      </div>
    )
  }

  if (offerState.status === "unavailable") {
    return (
      <div className={cn("flex flex-col gap-4", className)}>
        <p className="text-small text-muted-foreground">
          {stayUnavailableText(offerState.reason, accommodation, strings)}
        </p>
        {onChooseDates && (
          <Button type="button" variant="outline" className="w-full md:w-auto md:self-start" onClick={onChooseDates}>
            {strings.changeDates}
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <Price
        prefix={strings.from}
        amount={accommodation.lowest_nightly_rate.formatted}
        unit={strings.perNight}
        size={prominent ? "heading" : "body"}
      />
      {onChooseDates && (
        <Button type="button" variant="default" className="mt-3 w-full md:w-auto md:self-start" onClick={onChooseDates}>
          {strings.chooseDates}
        </Button>
      )}
    </div>
  )
}

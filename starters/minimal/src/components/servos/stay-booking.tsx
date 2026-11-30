"use client"

import { type StaySearchParams } from "@servos/react"

import { useBooking } from "@/components/servos/booking-provider"
import { StayOffer } from "@/components/servos/stay-offer"
import { StaySearchBar } from "@/components/servos/stay-search-bar"
import { useStayBooking, type StayBookingState } from "@/components/servos/use-stay-booking"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function StayBooking({
  accommodationId,
  shared,
  initialSearch,
  openCartOnAdd,
  onAdded,
  className,
}: {
  accommodationId: string
  shared?: boolean
  initialSearch?: Partial<StaySearchParams>
  openCartOnAdd?: boolean
  onAdded?: () => void
  className?: string
}) {
  const booking = useStayBooking({
    accommodationId,
    shared,
    initialSearch,
    openCartOnAdd,
    onAdded,
  })

  return <StayBookingPanel booking={booking} className={className} />
}

export function StayBookingPanel({ booking, className }: { booking: StayBookingState; className?: string }) {
  const strings = useBooking().strings.stays
  const { accommodation, loadError } = booking

  if (loadError) {
    return (
      <Alert variant="destructive" className={className}>
        <AlertDescription>{strings.couldNotLoad}</AlertDescription>
      </Alert>
    )
  }

  if (!accommodation) {
    return (
      <div className={cn("flex flex-col gap-8", className)}>
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-12 w-full rounded-button" />
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-8", className)}>
      <StaySearchBar
        stacked
        value={booking.params}
        maxGuests={accommodation.capacity}
        accommodationId={accommodation.public_id}
        datesOpen={booking.datesOpen}
        onDatesOpenChange={booking.setDatesOpen}
        onSearch={booking.search}
      />

      {booking.error && (
        <Alert variant="destructive">
          <AlertDescription>{booking.error}</AlertDescription>
        </Alert>
      )}

      <StayOffer
        accommodation={accommodation}
        offerState={booking.offerState}
        isSearching={booking.isSearching}
        isAdding={booking.isAdding}
        onAdd={() => void booking.addStay()}
        onChooseDates={() => booking.setDatesOpen(true)}
        prominent
        className="[&_button]:w-full"
      />
    </div>
  )
}

import { useEvent } from "@servos/react"

import { useBooking } from "@/components/servos/booking-provider"
import { TicketSelection } from "@/components/servos/ticket-selection"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function EventTickets({
  eventId,
  openCartOnAdd,
  onAdded,
  className,
}: {
  eventId: string
  openCartOnAdd?: boolean
  onAdded?: () => void
  className?: string
}) {
  const strings = useBooking().strings.events
  const { event, error } = useEvent(eventId)

  if (error) {
    return (
      <Alert variant="destructive" className={className}>
        <AlertDescription>{strings.couldNotLoad}</AlertDescription>
      </Alert>
    )
  }

  if (!event) {
    return (
      <div className={cn("flex flex-col gap-5", className)}>
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-12 w-full rounded-button" />
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <TicketSelection
        key={event.public_id}
        ticketVariants={event.ticket_variants}
        openCartOnAdd={openCartOnAdd}
        onAdded={onAdded}
      />
    </div>
  )
}

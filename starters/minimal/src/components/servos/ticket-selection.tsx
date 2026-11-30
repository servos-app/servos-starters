"use client"

import { useTicketSelection, type TicketVariant } from "@servos/react"

import { useAddedHandler, useBooking } from "@/components/servos/booking-provider"
import { QuantityStepper } from "@/components/servos/stepper"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function TicketSelection({
  ticketVariants,
  openCartOnAdd,
  onAdded,
}: {
  ticketVariants: TicketVariant[]
  openCartOnAdd?: boolean
  onAdded?: () => void
}) {
  const strings = useBooking().strings.events
  const handleAdded = useAddedHandler({ openCartOnAdd, onAdded })
  const selection = useTicketSelection(ticketVariants)
  const { tickets, namePrefixLength, totalTickets, setQuantity, isAdding, error } = selection
  const addToCart = () => selection.addToCart().then(handleAdded)

  if (ticketVariants.length === 0) {
    return <p className="text-body text-muted-foreground">{strings.noTickets}</p>
  }

  return (
    <>
      <div className="flex flex-col border-t border-border">
        {tickets.map(({ ticket, quantity, isSoldOut, min, max }) => (
          <div key={ticket.public_id} className="flex flex-col border-b border-border py-5">
            <div className={cn("flex w-full items-center justify-between gap-4", isSoldOut && "opacity-50")}>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <h3 className="text-body text-pretty">
                  <span className="text-muted-foreground">{ticket.name.slice(0, namePrefixLength)}</span>
                  {ticket.name.slice(namePrefixLength)}
                  {isSoldOut && <Badge className="ml-2 align-middle">{strings.soldOut}</Badge>}
                </h3>
                <p className="text-body tabular-nums">
                  {ticket.price.formatted} <span className="text-small text-muted-foreground">{strings.perTicket}</span>
                </p>
              </div>

              <QuantityStepper
                subject={strings.ticketsSubject(ticket.name)}
                value={quantity}
                onChange={(next) => setQuantity(ticket.public_id, next)}
                min={min}
                max={max}
              />
            </div>
          </div>
        ))}
      </div>

      {error && (
        <Alert variant="destructive" className="text-small">
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      <Button
        type="button"
        onClick={() => void addToCart()}
        disabled={isAdding || totalTickets === 0}
        variant="default"
        className="w-full"
      >
        {isAdding ? strings.adding : totalTickets === 0 ? strings.chooseTickets : strings.addTickets(totalTickets)}
      </Button>
    </>
  )
}

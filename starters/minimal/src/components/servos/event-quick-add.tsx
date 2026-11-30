import {
  formatAmount,
  formatMoment,
  useServos,
  useTicketSelection,
  type CartVisit,
  type ServosEvent,
} from "@servos/react"

import { useBooking } from "@/components/servos/booking-provider"
import { QuickAddPane, QuickAddSection } from "@/components/servos/quick-add-pane"
import { QuantityStepper } from "@/components/servos/stepper"
import { LOW_CAPACITY } from "@/components/servos/suggestion-row"
import { cn } from "@/lib/utils"

export function EventQuickAdd({
  event,
  visit,
  onBack,
  onAdded,
  onNavigate,
}: {
  event: ServosEvent
  visit: CartVisit
  onBack: () => void
  onAdded: () => void
  onNavigate: () => void
}) {
  const { locale, timeZone } = useServos()
  const { strings: allStrings, routes } = useBooking()
  const strings = allStrings.cart
  const { tickets, totalTickets, total, setQuantity, addToCart, isAdding, error } = useTicketSelection(
    event.ticket_variants,
    { initialQuantity: visit.guests },
  )

  const handleAdd = async () => {
    if (await addToCart()) onAdded()
  }

  return (
    <QuickAddPane
      onBack={onBack}
      media={event.medias[0]}
      title={event.name}
      meta={formatMoment(event.dtstart, locale, timeZone, {
        weekday: "long",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })}
      description={event.short_description}
      error={error?.message}
      actionLabel={
        isAdding
          ? strings.adding
          : totalTickets > 0 && total
            ? strings.addTotal(formatAmount(total.cents, total.currency, locale))
            : strings.chooseTickets
      }
      actionDisabled={totalTickets === 0 || isAdding}
      onAction={() => void handleAdd()}
      detailsHref={routes.event(event.public_id)}
      onNavigate={onNavigate}
    >
      <QuickAddSection label={strings.tickets}>
        {tickets.length === 0 ? (
          <p className="text-small text-muted-foreground">{strings.noTickets}</p>
        ) : (
          <div className="flex flex-col border-t border-border">
            {tickets.map(({ ticket, quantity, isSoldOut, min, max }) => (
              <div
                key={ticket.public_id}
                className={cn(
                  "flex items-center justify-between gap-4 border-b border-border py-4",
                  isSoldOut && "opacity-50",
                )}
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="truncate text-body">{ticket.name}</span>
                  <span className="text-body text-muted-foreground tabular-nums">
                    {ticket.price.formatted}
                    {isSoldOut
                      ? ` · ${strings.soldOut}`
                      : ticket.available_capacity <= LOW_CAPACITY && ` · ${strings.left(ticket.available_capacity)}`}
                  </span>
                </div>
                <QuantityStepper
                  subject={strings.ticketsSubject(ticket.name)}
                  value={quantity}
                  onChange={(next) => setQuantity(ticket.public_id, next)}
                  min={min}
                  max={max}
                />
              </div>
            ))}
          </div>
        )}
      </QuickAddSection>
    </QuickAddPane>
  )
}

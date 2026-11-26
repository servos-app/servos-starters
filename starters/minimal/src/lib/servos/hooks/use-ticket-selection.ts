import { useState } from "react"
import { useServos } from "../provider"
import type { Money, TicketVariant } from "../types"
import { useCartAction } from "./use-cart-action"

const NAME_SEPARATOR = /\s[-–—|]\s|:\s/g

function sharedPrefixLength(names: string[]) {
  const [first, ...others] = names
  if (!first || others.length === 0) return 0

  return [...first.matchAll(NAME_SEPARATOR)].reduce((length, match) => {
    const end = match.index + match[0].length
    const prefix = first.slice(0, end)
    const isShared = [first, ...others].every(
      (name) => name.startsWith(prefix) && name.length > end,
    )
    return isShared ? end : length
  }, 0)
}

function salesOpen(ticket: TicketVariant, now = Date.now()) {
  const windows = ticket.sales_windows ?? []
  if (windows.length === 0) return true

  return windows.some(
    (window) =>
      new Date(window.start_at).getTime() <= now && now < new Date(window.end_at).getTime(),
  )
}

export function ticketForSale(ticket: TicketVariant) {
  return ticket.available && ticket.available_capacity > 0 && salesOpen(ticket)
}

export function useTicketSelection(
  ticketVariants: TicketVariant[],
  {
    openCartOnAdd = true,
    initialQuantity = 1,
    onAdded,
  }: { openCartOnAdd?: boolean; initialQuantity?: number; onAdded?: () => void } = {},
) {
  const { addItem } = useServos()
  const action = useCartAction({ openCartOnAdd, onAdded })
  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const first = ticketVariants.find(ticketForSale)
    return first
      ? { [first.public_id]: Math.min(Math.max(1, initialQuantity), first.available_capacity) }
      : {}
  })

  const tickets = [...ticketVariants]
    .sort((a, b) => a.position - b.position)
    .map((ticket) => {
      const forSale = ticketForSale(ticket)
      return {
        ticket,
        quantity: quantities[ticket.public_id] ?? 0,
        isSoldOut: !forSale,
        min: 0,
        max: forSale ? ticket.available_capacity : 0,
      }
    })
  const selected = tickets.filter(({ quantity }) => quantity > 0)
  const totalTickets = selected.reduce((sum, { quantity }) => sum + quantity, 0)
  const currency = ticketVariants[0]?.price.currency
  const totalCents = selected.reduce(
    (sum, { ticket, quantity }) => sum + ticket.price.cents * quantity,
    0,
  )

  const setQuantity = (ticketId: string, quantity: number) => {
    const max = tickets.find(({ ticket }) => ticket.public_id === ticketId)?.max ?? 0
    setQuantities((current) => ({
      ...current,
      [ticketId]: Math.min(Math.max(0, quantity), max),
    }))
  }

  const addToCart = () => {
    if (totalTickets === 0) return Promise.resolve(false)

    return action
      .run(() =>
        selected.reduce(
          (queue, { ticket, quantity }) =>
            queue.then(() =>
              addItem({
                type: "ticket",
                attributes: { ticket_variant_id: ticket.public_id, quantity },
              }),
            ),
          Promise.resolve(),
        ),
      )
      .then((added) => {
        if (added) setQuantities({})
        return added
      })
  }

  return {
    tickets,
    namePrefixLength: sharedPrefixLength(ticketVariants.map((ticket) => ticket.name)),
    totalTickets,
    total: currency ? { cents: totalCents, currency } : undefined,
    setQuantity,
    addToCart,
    isAdding: action.isAdding,
    error: action.error,
  }
}

export function ticketPrices(ticketVariants: TicketVariant[]): Money[] {
  return ticketVariants
    .filter(ticketForSale)
    .map((ticket) => ticket.price)
    .sort((a, b) => a.cents - b.cents)
}

"use client"

import {
  formatDayRange,
  formatMoment,
  priceRange,
  ticketPrices,
  useCart,
  useServos,
  type Cart,
  type CartItem,
  type CartPackage,
  type Service,
  type ServosEvent,
} from "@servos/react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useState } from "react"

import { useBooking } from "@/components/servos/booking-provider"
import { CartCountdown } from "@/components/servos/cart-countdown"
import { CartItemCard, CartPackageCard } from "@/components/servos/cart-item-card"
import { EventQuickAdd } from "@/components/servos/event-quick-add"
import { PushPane } from "@/components/servos/push-pane"
import { ServiceQuickAdd } from "@/components/servos/service-quick-add"
import { pressable } from "@/components/servos/shared"
import { type CartStrings } from "@/components/servos/strings/cart"
import { SuggestionRow } from "@/components/servos/suggestion-row"
import { useCartSuggestions } from "@/components/servos/use-cart-suggestions"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

type QuickAdd = { kind: "event"; event: ServosEvent } | { kind: "service"; service: Service }

const PANE = "bg-background absolute inset-0 flex flex-col"
const PUSH = { type: "spring", bounce: 0, duration: 0.4 } as const
/* Rows leave faster than they arrive. */
const LEAVE = { duration: 0.24, ease: [0.23, 1, 0.32, 1] } as const

type Suggestions = ReturnType<typeof useCartSuggestions>

function eventPriceLabel(event: ServosEvent, strings: CartStrings) {
  const prices = ticketPrices(event.ticket_variants)
  if (prices.length === 0) return ""

  const lowest = prices[0]
  const label = lowest.cents !== prices[prices.length - 1].cents ? strings.from(lowest.formatted) : lowest.formatted
  return ` · ${label}`
}

function servicePriceLabel(service: Service, strings: CartStrings) {
  const range = priceRange(service.service_variants)
  if (!range) return null

  const price = range.min.cents !== range.max.cents ? strings.from(range.min.formatted) : range.min.formatted
  return service.booking_mode === "shared" ? `${price} ${strings.perPerson}` : price
}

export function CartSheet() {
  const { strings: allStrings, cartOpen: isOpen, closeCart: close } = useBooking()
  const strings = allStrings.cart
  const { cart, removeItem, removePackage } = useCart()
  const suggestions = useCartSuggestions()
  const reduceMotion = useReducedMotion()
  const [error, setError] = useState<string | null>(null)
  const [quickAdd, setQuickAdd] = useState<QuickAdd | null>(null)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const openQuickAdd = (next: QuickAdd) => {
    setQuickAdd(next)
    setQuickAddOpen(true)
  }
  const closeQuickAdd = () => setQuickAddOpen(false)
  const handleClose = () => {
    setError(null)
    closeQuickAdd()
    close()
  }

  const handleRemove = (remove: Promise<void>) => {
    setError(null)
    remove.catch((cause: unknown) => setError(cause instanceof Error ? cause.message : strings.removeFailed))
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <SheetContent
        className="flex w-full flex-col gap-0 overflow-hidden sm:max-w-lg"
        closeButton={true}
        closeLabel={strings.close}
      >
        <div className="relative min-h-0 flex-1">
          <PushPane
            inert={quickAddOpen}
            animate={
              reduceMotion
                ? { opacity: quickAddOpen ? 0 : 1 }
                : {
                    x: quickAddOpen ? "-30%" : "0%",
                    opacity: quickAddOpen ? 0 : 1,
                  }
            }
            className={PANE}
          >
            <CartPane
              cart={cart}
              error={error}
              suggestions={suggestions}
              onRemove={(itemId) => handleRemove(removeItem(itemId))}
              onRemovePackage={(cartPackageId) => handleRemove(removePackage(cartPackageId))}
              onQuickAdd={openQuickAdd}
              onClose={handleClose}
            />
          </PushPane>

          <PushPane
            inert={!quickAddOpen}
            animate={reduceMotion ? { opacity: quickAddOpen ? 1 : 0 } : { x: quickAddOpen ? "0%" : "100%" }}
            className={PANE}
          >
            <QuickAddStage
              quickAdd={quickAdd}
              visit={suggestions.visit}
              onBack={closeQuickAdd}
              onNavigate={handleClose}
            />
          </PushPane>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function CartPane({
  cart,
  error,
  suggestions,
  onRemove,
  onRemovePackage,
  onQuickAdd,
  onClose,
}: {
  cart: Cart | null
  error: string | null
  suggestions: Suggestions
  onRemove: (itemId: string) => void
  onRemovePackage: (cartPackageId: string) => void
  onQuickAdd: (next: QuickAdd) => void
  onClose: () => void
}) {
  const strings = useBooking().strings.cart
  const { refresh } = useCart()
  const items = cart?.items ?? []
  const hasItems = items.length > 0

  const handleExpired = () => {
    refresh().catch((cause: unknown) => console.error(cause))
  }

  return (
    <>
      <SheetHeader className="min-h-16 shrink-0 flex-row flex-wrap content-center items-baseline gap-x-3 gap-y-1 py-3 pr-16">
        <SheetTitle>{strings.title}</SheetTitle>
        <SheetDescription className={cn("tabular-nums", !hasItems && "sr-only")}>
          {hasItems ? strings.itemCount(cart?.total_quantity ?? 0) : strings.empty}
        </SheetDescription>
      </SheetHeader>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
        <div className="flex flex-col text-small">
          {cart?.items_expire_at && hasItems && (
            <div className="border-b px-6 py-5">
              <CartCountdown key={cart.items_expire_at} expiresAt={cart.items_expire_at} onExpired={handleExpired} />
            </div>
          )}

          {error && (
            <p role="alert" className="border-b px-6 py-4 text-small text-destructive">
              {error}
            </p>
          )}

          <CartItems
            items={items}
            packages={cart?.packages ?? []}
            onRemove={onRemove}
            onRemovePackage={onRemovePackage}
          />

          {hasItems && <CartSuggestions suggestions={suggestions} onQuickAdd={onQuickAdd} onClose={onClose} />}
        </div>

        {!hasItems && <CartEmpty onClose={onClose} />}
      </div>

      {cart && hasItems && <CartFooter cart={cart} />}
    </>
  )
}

function CartEmpty({ onClose }: { onClose: () => void }) {
  const strings = useBooking().strings.cart

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-10">
      <p className="text-body text-muted-foreground">{strings.empty}</p>
      <Button type="button" onClick={onClose}>
        {strings.keepBrowsing}
      </Button>
    </div>
  )
}

function CartItems({
  items,
  packages,
  onRemove,
  onRemovePackage,
}: {
  items: CartItem[]
  packages: CartPackage[]
  onRemove: (itemId: string) => void
  onRemovePackage: (cartPackageId: string) => void
}) {
  const { isLoading } = useCart()
  const reduceMotion = useReducedMotion()
  const hidden = reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
  const shown = reduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }
  const packagedIds = new Set(packages.flatMap((cartPackage) => cartPackage.item_ids))
  const looseItems = items.filter((item) => !packagedIds.has(item.public_id))

  return (
    <div className={cn(items.length > 0 && "divide-y border-b")}>
      <AnimatePresence initial={false}>
        {packages.map((cartPackage) => (
          <motion.div
            key={cartPackage.public_id}
            initial={hidden}
            animate={shown}
            exit={{ ...hidden, transition: LEAVE }}
            transition={PUSH}
            className="overflow-hidden"
          >
            <CartPackageCard
              cartPackage={cartPackage}
              onRemove={() => onRemovePackage(cartPackage.public_id)}
              isLoading={isLoading}
            />
          </motion.div>
        ))}
        {looseItems.map((item) => (
          <motion.div
            key={item.public_id}
            initial={hidden}
            animate={shown}
            exit={{ ...hidden, transition: LEAVE }}
            transition={PUSH}
            className="overflow-hidden"
          >
            <CartItemCard item={item} onRemove={() => onRemove(item.public_id)} isLoading={isLoading} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

function CartSuggestions({
  suggestions,
  onQuickAdd,
  onClose,
}: {
  suggestions: Suggestions
  onQuickAdd: (next: QuickAdd) => void
  onClose: () => void
}) {
  const { locale, timeZone } = useServos()
  const { strings: allStrings } = useBooking()
  const strings = allStrings.cart
  const { visit, events, services, count } = suggestions
  if (!visit || count === 0) return null

  return (
    <section className="flex flex-col px-6 pt-8 pb-6">
      <h3 className="pb-3 text-micro text-muted-foreground">
        {visit.hasStay ? strings.addToYourStay : strings.addToYourVisit}
      </h3>
      <div className="flex flex-col border-t border-border">
        <StaySuggestion suggestions={suggestions} onClose={onClose} />
        {events.map((event) => (
          <SuggestionRow
            key={event.public_id}
            thumbnail={event.medias[0]}
            title={event.name}
            subtitle={`${formatMoment(event.dtstart, locale, timeZone)}${eventPriceLabel(event, strings)}`}
            onSelect={() => onQuickAdd({ kind: "event", event })}
          />
        ))}
        {services.map((service) => (
          <SuggestionRow
            key={service.public_id}
            thumbnail={service.medias[0] ?? service.thumbnail}
            title={service.name}
            subtitle={servicePriceLabel(service, strings)}
            onSelect={() => onQuickAdd({ kind: "service", service })}
          />
        ))}
      </div>
    </section>
  )
}

function StaySuggestion({ suggestions, onClose }: { suggestions: Suggestions; onClose: () => void }) {
  const { locale } = useServos()
  const { strings: allStrings, routes } = useBooking()
  const strings = allStrings.cart
  const { visit, stays, stayNight } = suggestions
  const stayOffer = stays[0]
  if (!visit || !stayOffer || !stayNight) return null

  return (
    <SuggestionRow
      thumbnail={stayOffer.medias[0]}
      title={strings.stayTheNight}
      subtitle={`${formatDayRange(stayNight.checkIn, stayNight.checkOut, locale)} · ${strings.from(stayOffer.lowest_nightly_rate.formatted)}`}
      href={routes.stays({
        checkIn: stayNight.checkIn,
        checkOut: stayNight.checkOut,
        adults: visit.guests,
      })}
      onSelect={onClose}
    />
  )
}

function CartFooter({ cart }: { cart: Cart }) {
  const strings = useBooking().strings.cart
  const { trackBeginCheckout } = useCart()
  const { totals } = cart

  return (
    <div className="flex shrink-0 flex-col gap-4 border-t px-6 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-1.5">
        {totals.discount.cents > 0 && (
          <>
            <div className="flex justify-between text-small tabular-nums">
              <span className="text-muted-foreground">{strings.subtotal}</span>
              <span>{totals.subtotal.formatted}</span>
            </div>
            <div className="flex justify-between text-small tabular-nums">
              <span className="text-muted-foreground">{strings.discount}</span>
              <span>-{totals.discount.formatted}</span>
            </div>
          </>
        )}
        <div className="flex items-baseline justify-between gap-4 pt-1 tabular-nums">
          <span className="text-body">{strings.total}</span>
          <span className="text-heading">{totals.total.formatted}</span>
        </div>
        {totals.tax.cents > 0 && (
          <p className="text-right text-micro text-muted-foreground tabular-nums">
            {strings.includesTax(totals.tax.formatted)}
          </p>
        )}
      </div>

      <Button asChild variant="default" className={cn("w-full", pressable)}>
        <a href={cart.checkout_url} onClick={trackBeginCheckout}>
          {strings.checkout}
        </a>
      </Button>
      <p className="text-center text-micro text-muted-foreground">{strings.checkoutNote}</p>
    </div>
  )
}

function QuickAddStage({
  quickAdd,
  visit,
  onBack,
  onNavigate,
}: {
  quickAdd: QuickAdd | null
  visit: Suggestions["visit"]
  onBack: () => void
  onNavigate: () => void
}) {
  if (!visit || !quickAdd) return null

  if (quickAdd.kind === "event") {
    return (
      <EventQuickAdd
        key={quickAdd.event.public_id}
        event={quickAdd.event}
        visit={visit}
        onBack={onBack}
        onAdded={onBack}
        onNavigate={onNavigate}
      />
    )
  }

  return (
    <ServiceQuickAdd
      key={quickAdd.service.public_id}
      service={quickAdd.service}
      visit={visit}
      onBack={onBack}
      onAdded={onBack}
      onNavigate={onNavigate}
    />
  )
}

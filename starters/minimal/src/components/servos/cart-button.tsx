import { useCart } from "@servos/react"
import { ShoppingBag } from "lucide-react"
import { forwardRef, type ComponentPropsWithoutRef } from "react"

import { useBooking } from "@/components/servos/booking-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const MAX_DISPLAYED_COUNT = 99

/**
 * A round outline button with a bag, the same size as the menu button next to it.
 * The number of items sits on its top-right edge. The label is for screen readers.
 */
export const CartButton = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<"button">>(function CartButton(
  { className, onClick, ...props },
  ref,
) {
  const { strings: allStrings, openCart: open } = useBooking()
  const strings = allStrings.cart
  const { cart } = useCart()
  const count = cart?.total_quantity ?? 0

  return (
    <Button
      ref={ref}
      type="button"
      variant="outline"
      size="icon"
      className={cn("relative", className)}
      aria-label={strings.openLabel(count)}
      {...props}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) open()
      }}
    >
      <ShoppingBag aria-hidden strokeWidth={1.25} />
      {count > 0 && (
        <Badge variant="count" aria-hidden className="absolute -top-1 -right-1">
          {count > MAX_DISPLAYED_COUNT ? `${MAX_DISPLAYED_COUNT}+` : count}
        </Badge>
      )}
    </Button>
  )
})

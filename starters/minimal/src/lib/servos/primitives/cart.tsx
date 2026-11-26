import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type MouseEvent,
  type ReactNode,
} from "react"
import { Slot } from "radix-ui"
import { useCart } from "../provider"

type CartTriggerProps = ComponentPropsWithoutRef<"button"> & { asChild?: boolean }

export const CartTrigger = forwardRef<HTMLButtonElement, CartTriggerProps>(
  function CartTrigger({ asChild = false, onClick, ...props }, ref) {
    const { cart, open } = useCart()
    const Comp = asChild ? Slot.Root : "button"

    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : "button"}
        data-items={cart?.total_quantity ?? 0}
        onClick={(event: MouseEvent<HTMLButtonElement>) => {
          onClick?.(event)
          if (!event.defaultPrevented) open()
        }}
        {...props}
      />
    )
  },
)

type CartCheckoutLinkProps = ComponentPropsWithoutRef<"a"> & { asChild?: boolean }

export const CartCheckoutLink = forwardRef<HTMLAnchorElement, CartCheckoutLinkProps>(
  function CartCheckoutLink({ asChild = false, onClick, ...props }, ref) {
    const { cart, trackBeginCheckout } = useCart()
    const Comp = asChild ? Slot.Root : "a"
    if (!cart || cart.items_count === 0) return null

    return (
      <Comp
        ref={ref}
        href={cart.checkout_url}
        onClick={(event: MouseEvent<HTMLAnchorElement>) => {
          onClick?.(event)
          if (!event.defaultPrevented) trackBeginCheckout()
        }}
        {...props}
      />
    )
  },
)

export function CartCount({
  children,
}: {
  children?: (count: number) => ReactNode
}) {
  const count = useCart().cart?.total_quantity ?? 0
  if (children) return <>{children(count)}</>
  return count > 0 ? <>{count}</> : null
}

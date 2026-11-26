import { forwardRef, type ComponentPropsWithoutRef } from "react"
import { Slot } from "radix-ui"
import type { Money as MoneyValue } from "../types"

type MoneyProps = Omit<ComponentPropsWithoutRef<"span">, "children"> & {
  value: MoneyValue | undefined
  abbreviated?: boolean
  asChild?: boolean
}

export const Money = forwardRef<HTMLSpanElement, MoneyProps>(function Money(
  { value, abbreviated = false, asChild = false, ...props },
  ref,
) {
  const Comp = asChild ? Slot.Root : "span"
  if (!value) return null

  return (
    <Comp ref={ref} data-currency={value.currency} {...props}>
      {abbreviated ? value.abbreviated : value.formatted}
    </Comp>
  )
})

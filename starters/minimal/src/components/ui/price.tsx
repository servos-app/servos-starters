import { cva, type VariantProps } from "class-variance-authority"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

const priceVariants = cva("", {
  variants: {
    layout: {
      /** One line that wraps between words, never inside the amount. */
      inline: "text-pretty",
      /** The amount on one line, the unit under it. For bars that must keep one height. */
      stacked: "flex min-w-0 flex-col",
    },
  },
  defaultVariants: { layout: "inline" },
})

const amountVariants = cva("whitespace-nowrap tabular-nums", {
  variants: { size: { body: "text-body", heading: "text-heading" } },
  defaultVariants: { size: "body" },
})

/**
 * A price: a small grey word before it, the amount, a small grey unit after it.
 * "From 2,400 NOK per night".
 *
 * ```tsx
 * <Price prefix="From" amount="2,400 NOK" unit="per night" size="heading" />
 * <Price layout="stacked" amount="4,800 NOK" unit="2 nights" />
 * ```
 */
export function Price({
  amount,
  prefix,
  unit,
  size,
  layout,
  className,
}: {
  amount: ReactNode
  prefix?: ReactNode
  unit?: ReactNode
  className?: string
} & VariantProps<typeof amountVariants> &
  VariantProps<typeof priceVariants>) {
  const stacked = layout === "stacked"

  return (
    <p className={cn(priceVariants({ layout }), className)}>
      <span>
        {prefix && <span className="text-small text-muted-foreground">{prefix} </span>}
        <span className={amountVariants({ size })}>{amount}</span>
      </span>
      {unit && (
        <span className={cn("text-small text-muted-foreground", stacked && "truncate")}>
          {!stacked && " "}
          {unit}
        </span>
      )}
    </p>
  )
}

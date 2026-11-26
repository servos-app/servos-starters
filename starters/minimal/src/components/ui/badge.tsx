import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentPropsWithoutRef } from "react"

import { cn } from "@/lib/utils"

const badgeVariants = cva("inline-flex items-center justify-center rounded-full text-micro tabular-nums", {
  variants: {
    variant: {
      /** A short status next to a name: "Sold out", "New". */
      outline: "h-5 border border-foreground px-2",
      /** A count on a button's corner. */
      count: "h-4.5 min-w-4.5 bg-foreground px-1 text-background",
    },
  },
  defaultVariants: { variant: "outline" },
})

/** A small pill for a status or a count. */
export function Badge({
  variant,
  className,
  ...props
}: ComponentPropsWithoutRef<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

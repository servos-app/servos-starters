import type { ComponentPropsWithoutRef, ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * A list split by 1px lines: facts, links, menu items. Use it instead of boxes or cards.
 * `columns={2}` puts the rows in two columns when the list itself is at least 42rem wide, with a line
 * on top of each column. It measures its own width, not the screen's, so it stays one column in a
 * narrow column next to a photo. `className` goes on the outer box, for placing the list in a grid.
 *
 * ```tsx
 * <Rows columns={2}>
 *   <Row>Free Wi-Fi</Row>
 *   <Row label="Check-in from">15:00</Row>
 * </Rows>
 * ```
 */
export function Rows({ columns = 1, className, ...props }: ComponentPropsWithoutRef<"ul"> & { columns?: 1 | 2 }) {
  return (
    <div className={cn("@container", className)}>
      <ul
        className={cn(
          "grid content-start gap-x-grid",
          "[&>li]:border-b [&>li]:border-foreground/60 [&>li:first-child]:border-t",
          columns === 2 && "@2xl:grid-cols-2 @2xl:[&>li:nth-child(2)]:border-t",
        )}
        {...props}
      />
    </div>
  )
}

/** One row. With a `label`, the label sits left in grey and the value right. */
export function Row({
  label,
  children,
  className,
  ...props
}: Omit<ComponentPropsWithoutRef<"li">, "children"> & { label?: ReactNode; children: ReactNode }) {
  return (
    <li className={cn("flex min-h-11 items-center gap-3 py-2 text-small", className)} {...props}>
      {label && <span className="text-muted-foreground">{label}</span>}
      <span className={cn(label && "ml-auto text-right")}>{children}</span>
    </li>
  )
}

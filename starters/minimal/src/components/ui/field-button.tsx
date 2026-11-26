import { forwardRef, type ComponentPropsWithoutRef } from "react"

import { cn } from "@/lib/utils"

/**
 * A field that opens a picker: a small label above the value, a 1px line under it. No box.
 * Use it as the trigger of a Popover or Drawer for dates, guests or times.
 *
 * ```tsx
 * <FieldGroup className="sm:grid-cols-2">
 *   <FieldButton label="Dates" placeholder="Add dates" value={dates} />
 *   <FieldButton label="Guests" placeholder="Add guests" value="2 adults" />
 * </FieldGroup>
 * ```
 */
export const FieldButton = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<"button"> & { label: string; value?: string; placeholder: string }
>(function FieldButton({ label, value, placeholder, className, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        "flex w-full min-w-0 flex-col items-start gap-2 border-b border-input pt-1 pb-3 text-left text-small",
        "transition-[border-color,opacity] duration-150 outline-none hover:border-foreground data-[state=open]:border-foreground",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-40",
        className,
      )}
      {...props}
    >
      <span className="text-micro text-muted-foreground">{label}</span>
      <span className={cn("w-full truncate tabular-nums", !value && "text-muted-foreground")}>
        {value ?? placeholder}
      </span>
    </button>
  )
})

/** Fields side by side or stacked, with the grid gap between them. */
export function FieldGroup({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("grid grid-cols-1 gap-x-grid gap-y-5", className)} {...props} />
}

import { Plus } from "lucide-react"
import { Accordion as AccordionPrimitive } from "radix-ui"
import type { ComponentPropsWithoutRef } from "react"

import { cn } from "@/lib/utils"

/**
 * Rows that open to show more. Each row has a line under it; the plus turns into a cross.
 * The answer opens over 200 ms and closes over 150 ms. Reduced motion: no height change.
 *
 * ```tsx
 * <Accordion type="multiple">
 *   <AccordionItem value="parking">
 *     <AccordionTrigger>Is there parking?</AccordionTrigger>
 *     <AccordionContent>Yes, behind the house.</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
export const Accordion = AccordionPrimitive.Root

export function AccordionItem({ className, ...props }: ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item className={cn("border-b border-foreground/60", className)} {...props} />
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header>
      <AccordionPrimitive.Trigger
        className={cn(
          "group flex w-full items-center justify-between gap-6 py-4 text-left text-heading outline-none",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          className,
        )}
        {...props}
      >
        {children}
        <Plus
          aria-hidden
          strokeWidth={1}
          className="size-6 shrink-0 transition-transform duration-200 ease-out group-data-[state=open]:rotate-45 motion-reduce:transition-none"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

export function AccordionContent({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=closed]:duration-150 data-[state=open]:animate-accordion-down motion-reduce:animate-none"
      {...props}
    >
      <div className={cn("max-w-[60ch] pb-6 text-body whitespace-pre-line", className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

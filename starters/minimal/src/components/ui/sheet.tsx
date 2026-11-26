import { XIcon } from "lucide-react"
import { Dialog as SheetPrimitive } from "radix-ui"
import type { ComponentPropsWithoutRef } from "react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function Sheet({ ...props }: ComponentPropsWithoutRef<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({ ...props }: ComponentPropsWithoutRef<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: ComponentPropsWithoutRef<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: ComponentPropsWithoutRef<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: ComponentPropsWithoutRef<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-100 bg-black/40 ease-out fade-in fade-out data-[state=closed]:animate-out data-[state=closed]:duration-200 data-[state=open]:animate-in data-[state=open]:duration-320",
        className,
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  closeButton = false,
  closeLabel = "Close",
  ...props
}: ComponentPropsWithoutRef<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left"
  closeButton?: boolean
  closeLabel?: string
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          /* Opens on the drawer curve, closes faster on ease-out. Reduced motion: fade only. */
          "fixed z-100 flex flex-col gap-4 bg-background text-foreground data-[state=closed]:animate-out data-[state=closed]:duration-200 data-[state=closed]:ease-out data-[state=open]:animate-in data-[state=open]:duration-320 data-[state=open]:ease-drawer motion-reduce:fade-in motion-reduce:fade-out",
          side === "right" &&
            "inset-y-0 right-0 h-full w-4/5 border-l slide-in-from-right slide-out-to-right motion-reduce:slide-in-from-right-0 motion-reduce:slide-out-to-right-0 sm:max-w-md",
          side === "left" &&
            "inset-y-0 left-0 h-full w-4/5 border-r slide-in-from-left slide-out-to-left motion-reduce:slide-in-from-left-0 motion-reduce:slide-out-to-left-0 sm:max-w-md",
          side === "top" &&
            "inset-x-0 top-0 h-auto border-b slide-in-from-top slide-out-to-top motion-reduce:slide-in-from-top-0 motion-reduce:slide-out-to-top-0",
          side === "bottom" &&
            "inset-x-0 bottom-0 h-auto border-t slide-in-from-bottom slide-out-to-bottom motion-reduce:slide-in-from-bottom-0 motion-reduce:slide-out-to-bottom-0",
          className,
        )}
        {...props}
      >
        {children}
        {closeButton && (
          <SheetPrimitive.Close
            className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "absolute top-3.5 right-4")}
          >
            <XIcon className="size-5" strokeWidth={1.25} />
            <span className="sr-only">{closeLabel}</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div data-slot="sheet-header" className={cn("flex gap-1.5 border-b px-6 py-5", className)} {...props} />
}

function SheetFooter({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div data-slot="sheet-footer" className={cn("mt-auto flex flex-col gap-3 px-6 py-5", className)} {...props} />
}

function SheetTitle({ className, ...props }: ComponentPropsWithoutRef<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-subtitle text-foreground", className)}
      {...props}
    />
  )
}

function SheetDescription({ className, ...props }: ComponentPropsWithoutRef<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-small text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription }

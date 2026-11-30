import { ChevronLeft, X } from "lucide-react"
import type { ReactNode, Ref } from "react"

import { useBooking } from "@/components/servos/booking-provider"
import { Button, buttonVariants } from "@/components/ui/button"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer"
import { cn } from "@/lib/utils"

export const PICKER_DRAWER =
  "bg-popover data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:max-h-[calc(100dvh-1.5rem)]"

export function MobilePicker({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className={cn(PICKER_DRAWER, "h-dvh")}>
        <DrawerTitle className="sr-only">{title}</DrawerTitle>
        {children}
      </DrawerContent>
    </Drawer>
  )
}

export function PickerCloseButton() {
  const strings = useBooking().strings.search

  return (
    <DrawerClose className={buttonVariants({ variant: "outline", size: "icon" })}>
      <X className="size-4" />
      <span className="sr-only">{strings.close}</span>
    </DrawerClose>
  )
}

export function PickerPage({
  title,
  description,
  backLabel,
  onBack,
  onScroll,
  bodyRef,
  children,
  actionLabel,
  actionDisabled = false,
  onAction,
}: {
  title: string
  description: string
  backLabel?: string
  onBack?: () => void
  onScroll?: () => void
  bodyRef?: Ref<HTMLDivElement>
  children: ReactNode
  actionLabel?: string
  actionDisabled?: boolean
  onAction: () => void
}) {
  const strings = useBooking().strings.search

  return (
    <>
      <div className="flex shrink-0 items-center justify-between gap-4 px-gutter pt-4 pb-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className={cn(buttonVariants({ variant: "ghost" }), "-ml-3 gap-1 pl-2")}
          >
            <ChevronLeft />
            {backLabel}
          </button>
        ) : (
          <h2 className="text-subtitle">{title}</h2>
        )}
        <PickerCloseButton />
      </div>
      <div className="flex shrink-0 flex-col gap-2 px-gutter pb-5">
        {onBack && <h2 className="text-subtitle">{title}</h2>}
        <DrawerDescription>{description}</DrawerDescription>
      </div>

      <div ref={bodyRef} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {children}
      </div>

      <div className="shrink-0 border-t px-gutter pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button type="button" variant="outline" className="w-full" disabled={actionDisabled} onClick={onAction}>
          {actionLabel ?? strings.continue}
        </Button>
      </div>
    </>
  )
}

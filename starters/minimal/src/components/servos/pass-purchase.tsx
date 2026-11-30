"use client"

import { usePass, usePassPurchase, type Pass } from "@servos/react"

import { useAddedHandler, useBooking } from "@/components/servos/booking-provider"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

type PassPurchaseState = ReturnType<typeof usePassPurchase>

export function PassPurchase({
  passId,
  openCartOnAdd,
  onAdded,
  className,
}: {
  passId: string
  openCartOnAdd?: boolean
  onAdded?: () => void
  className?: string
}) {
  const strings = useBooking().strings.passes
  const { pass, error } = usePass(passId)
  const handleAdded = useAddedHandler({ openCartOnAdd, onAdded })
  const raw = usePassPurchase(pass)
  const purchase = { ...raw, addToCart: () => raw.addToCart().then(handleAdded) }

  if (error) {
    return (
      <Alert variant="destructive" className={className}>
        <AlertDescription>{strings.couldNotLoad}</AlertDescription>
      </Alert>
    )
  }

  if (!pass) {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-56" />
        <Skeleton className="mt-3 h-12 w-full rounded-button" />
      </div>
    )
  }

  return <PassPurchasePanel pass={pass} purchase={purchase} className={className} />
}

export function PassPurchasePanel({
  pass,
  purchase,
  className,
}: {
  pass: Pass
  purchase: PassPurchaseState
  className?: string
}) {
  const strings = useBooking().strings.passes

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {purchase.error && (
        <Alert variant="destructive">
          <AlertDescription>{purchase.error.message}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-col gap-2">
        <p className="whitespace-nowrap tabular-nums">
          <span className="text-small text-muted-foreground">{strings.uses(pass.unit_count)} </span>
          <span className="text-heading">{pass.price.formatted}</span>
        </p>
        <p className="text-small text-muted-foreground tabular-nums">
          {strings.perUse(pass.unit_price.formatted)} · {pass.human_validity}
        </p>
        <Button
          type="button"
          variant="default"
          className="mt-3 w-full"
          onClick={() => void purchase.addToCart()}
          disabled={purchase.isAdding}
        >
          {purchase.isAdding ? strings.adding : strings.addToCart}
        </Button>
      </div>
    </div>
  )
}

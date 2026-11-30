import { useService } from "@servos/react"

import { useBooking } from "@/components/servos/booking-provider"
import { ServiceBooking } from "@/components/servos/service-booking"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function ExperienceBooking({
  serviceId,
  variantId,
  openCartOnAdd,
  onAdded,
  className,
}: {
  serviceId: string
  variantId?: string
  openCartOnAdd?: boolean
  onAdded?: () => void
  className?: string
}) {
  const strings = useBooking().strings.experiences
  const { service, error } = useService(serviceId)

  if (error) {
    return (
      <Alert variant="destructive" className={className}>
        <AlertDescription>{strings.couldNotLoad}</AlertDescription>
      </Alert>
    )
  }

  if (!service) {
    return (
      <div className={cn("flex flex-col gap-5", className)}>
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-12 w-full rounded-button" />
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <ServiceBooking
        key={`${service.public_id}:${variantId ?? ""}`}
        service={service}
        variantId={variantId}
        openCartOnAdd={openCartOnAdd}
        onAdded={onAdded}
      />
    </div>
  )
}

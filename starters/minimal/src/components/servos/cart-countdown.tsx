import { Clock } from "lucide-react"

import { useCountdown, useServos } from "@/lib/servos"
import { cn } from "@/lib/utils"

export function CartCountdown({
  expiresAt,
  onExpired,
  totalDuration,
}: {
  expiresAt: string
  onExpired?: () => void
  totalDuration?: number
}) {
  const strings = useServos().strings.cart
  const { isExpired, fraction, label, urgency } = useCountdown(expiresAt, {
    onExpired,
    totalDuration,
  })

  if (isExpired) return null

  return (
    <div className="flex w-full flex-col gap-2" data-urgency={urgency}>
      <div className="flex items-center justify-between gap-4 text-small">
        <span className="flex items-center gap-2 text-muted-foreground">
          <Clock className="size-4" strokeWidth={1.25} />
          {strings.heldForYou}
        </span>
        <span className={cn("tabular-nums", urgency === "urgent" && "text-destructive")}>{label}</span>
      </div>
      <div className="h-px w-full overflow-hidden bg-border">
        <div
          className={cn(
            "h-full origin-left transition-transform duration-1000 ease-linear motion-reduce:transition-none",
            urgency === "urgent" ? "bg-destructive" : "bg-foreground",
          )}
          style={{ transform: `scaleX(${fraction})` }}
        />
      </div>
    </div>
  )
}

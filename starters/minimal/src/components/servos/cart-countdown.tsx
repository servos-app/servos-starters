import { useCountdown } from "@servos/react"
import { Clock } from "lucide-react"

import { useBooking } from "@/components/servos/booking-provider"
import type { CartStrings } from "@/components/servos/strings/cart"
import { cn } from "@/lib/utils"

const MINUTE = 60 * 1000
const URGENT_BELOW = 3 * MINUTE
const SOON_BELOW = 5 * MINUTE

function remainingLabel(
  { days, hours, minutes, seconds }: { days: number; hours: number; minutes: number; seconds: number },
  strings: CartStrings,
) {
  if (days >= 1) return hours === 0 ? strings.days(days) : `${strings.days(days)}, ${strings.hours(hours)}`
  if (hours >= 1) {
    return minutes === 0 ? strings.hours(hours) : `${strings.hours(hours)}, ${strings.minutesShort(minutes)}`
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`
}

/** How long the cart holds its items, as a label and a shrinking line. */
export function CartCountdown({
  expiresAt,
  onExpired,
  totalDuration,
}: {
  expiresAt: string
  onExpired?: () => void
  totalDuration?: number
}) {
  const strings = useBooking().strings.cart
  const countdown = useCountdown(expiresAt, { onExpired, totalDuration })
  const { isExpired, fraction, remaining } = countdown
  const label = remainingLabel(countdown, strings)
  const urgency = remaining < URGENT_BELOW ? "urgent" : remaining < SOON_BELOW ? "soon" : "calm"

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

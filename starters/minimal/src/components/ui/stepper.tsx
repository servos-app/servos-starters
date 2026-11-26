import { Minus, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * − value +. Two round buttons around a number. The buttons turn off at `min` and `max`.
 *
 * ```tsx
 * <Stepper value={guests} onChange={setGuests} min={1} max={6} decreaseLabel="Fewer guests" increaseLabel="More guests" />
 * ```
 */
export function Stepper({
  value,
  onChange,
  min,
  max,
  decreaseLabel,
  increaseLabel,
  className,
}: {
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  decreaseLabel: string
  increaseLabel: string
  className?: string
}) {
  return (
    <div className={cn("flex shrink-0 items-center gap-1", className)}>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={decreaseLabel}
      >
        <Minus />
      </Button>
      <span className="w-9 text-center text-body tabular-nums" aria-live="polite">
        {value}
      </span>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={increaseLabel}
      >
        <Plus />
      </Button>
    </div>
  )
}

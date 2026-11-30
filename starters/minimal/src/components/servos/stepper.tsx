import { useBooking } from "@/components/servos/booking-provider"
import { Stepper as BaseStepper } from "@/components/ui/stepper"

/** A labelled row with a stepper on the right: "Adults · 18 and over   − 2 +". */
export function Stepper({
  label,
  hint,
  value,
  onChange,
  min,
  max,
}: {
  label: string
  hint?: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-col gap-1">
        <span className="text-body">{label}</span>
        {hint && <span className="text-small text-muted-foreground">{hint}</span>}
      </div>
      <QuantityStepper subject={label.toLowerCase()} value={value} onChange={onChange} min={min} max={max} />
    </div>
  )
}

/** The design system's stepper with the kit's "Fewer …" and "More …" labels. */
export function QuantityStepper({
  subject,
  ...props
}: {
  subject: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
}) {
  const strings = useBooking().strings.search
  return <BaseStepper {...props} decreaseLabel={strings.fewer(subject)} increaseLabel={strings.more(subject)} />
}

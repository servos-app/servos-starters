import { useBooking } from "@/components/servos/booking-provider"
import { Price } from "@/components/ui/price"

/** The design system's price with the kit's "From". */
export function PriceLine({
  amount,
  from = false,
  unit,
}: {
  amount: { formatted: string } | string
  from?: boolean
  unit?: string | null
}) {
  const strings = useBooking().strings.offerings
  return (
    <Price
      prefix={from ? strings.from : undefined}
      amount={typeof amount === "string" ? amount : amount.formatted}
      unit={unit}
    />
  )
}

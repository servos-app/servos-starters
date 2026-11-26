import { Price } from "@/components/ui/price"
import { useServos } from "@/lib/servos"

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
  const strings = useServos().strings.offerings
  return (
    <Price
      prefix={from ? strings.from : undefined}
      amount={typeof amount === "string" ? amount : amount.formatted}
      unit={unit}
    />
  )
}

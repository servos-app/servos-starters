import { useState } from "react"
import type { Guests } from "../types"

export const ADULT_AGE = 18
export const INFANT_MAX_AGE = 2
const MAX_INFANTS = 4

export function useStayGuests(value: Guests, maxGuests: number) {
  const [adults, setAdults] = useState(value.adults)
  const [children, setChildren] = useState(value.children)
  const [infants, setInfants] = useState(value.infants)
  const isChanged =
    adults !== value.adults || children !== value.children || infants !== value.infants

  return {
    adults,
    children,
    infants,
    changes: isChanged ? { adults, children, infants } : null,
    fields: {
      adults: { value: adults, onChange: setAdults, min: 1, max: maxGuests - children },
      children: { value: children, onChange: setChildren, min: 0, max: maxGuests - adults },
      infants: { value: infants, onChange: setInfants, min: 0, max: MAX_INFANTS },
    },
  }
}

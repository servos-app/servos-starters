import { useState } from "react"
import { useServos } from "../provider"
import { stayOfferState } from "../stay-offer"
import type { StaySearchParams } from "../types"
import { useAccommodation } from "./use-catalog"
import { useStaySearch } from "./use-stay-search"
import { useCartAction } from "./use-cart-action"

export function useStayBooking({
  accommodationId,
  shared = false,
  initialSearch,
  openCartOnAdd = true,
  onAdded,
}: {
  accommodationId: string
  shared?: boolean
  initialSearch?: Partial<StaySearchParams>
  openCartOnAdd?: boolean
  onAdded?: () => void
}) {
  const { strings, addItem } = useServos()
  const action = useCartAction({ openCartOnAdd, onAdded })
  const { accommodation, error: loadError } = useAccommodation(accommodationId)
  const { params, result, isSearching, error: searchError, search } = useStaySearch({
    initial: initialSearch,
    accommodationIds: [accommodationId],
    shared,
  })
  const [datesOpen, setDatesOpen] = useState(false)

  const addStay = () => {
    const { checkIn, checkOut, adults, children, infants } = params
    if (!accommodation || !checkIn || !checkOut) return Promise.resolve(false)

    return action.run(() =>
      addItem({
        type: "stay",
        attributes: {
          accommodation_id: accommodation.public_id,
          check_in_date: checkIn,
          check_out_date: checkOut,
          occupancy: { adults, children, infants },
        },
      }),
    )
  }

  return {
    accommodation,
    loadError,
    params,
    search,
    offerState: accommodation
      ? stayOfferState(accommodation, params, result, strings.stays)
      : ({ status: "undated" } as const),
    isSearching,
    isAdding: action.isAdding,
    datesOpen,
    setDatesOpen,
    addStay,
    error: action.error ?? (searchError ? strings.stays.couldNotLoad : undefined),
  }
}

export type StayBookingState = ReturnType<typeof useStayBooking>

import { stayCartItem, stayOfferState, useAccommodation, useCart, type StaySearchParams } from "@servos/react"
import { useState } from "react"

import { useAddedHandler, useBooking } from "@/components/servos/booking-provider"
import { useBookingStaySearch } from "@/components/servos/use-booking-stay-search"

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
  const { strings } = useBooking()
  const { addItem } = useCart()
  const handleAdded = useAddedHandler({ openCartOnAdd, onAdded })
  const { accommodation, error: loadError } = useAccommodation(accommodationId)
  const {
    params,
    result,
    isSearching,
    error: searchError,
    search,
  } = useBookingStaySearch({
    initial: initialSearch,
    accommodationIds: [accommodationId],
    shared,
  })
  const [datesOpen, setDatesOpen] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [addError, setAddError] = useState<string>()

  const addStay = async () => {
    const item = accommodation && stayCartItem(accommodation.public_id, params)
    if (!item) return false

    setIsAdding(true)
    setAddError(undefined)
    try {
      await addItem(item)
      return handleAdded(true)
    } catch (failure) {
      setAddError(failure instanceof Error ? failure.message : String(failure))
      return false
    } finally {
      setIsAdding(false)
    }
  }

  return {
    accommodation,
    loadError,
    params,
    search,
    offerState: accommodation ? stayOfferState(accommodation, params, result) : ({ status: "undated" } as const),
    isSearching,
    isAdding,
    datesOpen,
    setDatesOpen,
    addStay,
    error: addError ?? (searchError ? strings.stays.couldNotLoad : undefined),
  }
}

export type StayBookingState = ReturnType<typeof useStayBooking>

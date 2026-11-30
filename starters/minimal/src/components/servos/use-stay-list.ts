import {
  stayCartItem,
  stayOfferState,
  stayTotalCents,
  useAccommodations,
  useCart,
  type Accommodation,
  type StaySearchParams,
} from "@servos/react"
import { useState } from "react"

import { useAddedHandler, useBooking } from "@/components/servos/booking-provider"
import { useBookingStaySearch } from "@/components/servos/use-booking-stay-search"

const FALLBACK_MAX_GUESTS = 10

export function useStayList({
  initialSearch,
  accommodationIds,
  shared = false,
  openCartOnAdd = true,
}: {
  initialSearch?: Partial<StaySearchParams>
  accommodationIds?: string[]
  shared?: boolean
  openCartOnAdd?: boolean
} = {}) {
  const { strings } = useBooking()
  const { addItem } = useCart()
  const handleAdded = useAddedHandler({ openCartOnAdd })
  const { accommodations: loaded, error: loadError } = useAccommodations()
  const {
    params,
    result,
    isSearching,
    error: searchError,
    search,
  } = useBookingStaySearch({
    initial: initialSearch,
    accommodationIds,
    shared,
  })
  const [addingId, setAddingId] = useState<string>()
  const [addError, setAddError] = useState<string>()

  const wanted = accommodationIds && new Set(accommodationIds)
  const accommodations = (loaded ?? []).filter((accommodation) => !wanted || wanted.has(accommodation.public_id))

  const addStay = async (accommodation: Accommodation) => {
    const item = stayCartItem(accommodation.public_id, params)
    if (!item) return false

    setAddingId(accommodation.public_id)
    setAddError(undefined)
    try {
      await addItem(item)
      return handleAdded(true)
    } catch (failure) {
      setAddError(failure instanceof Error ? failure.message : String(failure))
      return false
    } finally {
      setAddingId(undefined)
    }
  }

  const stays = accommodations.map((accommodation) => ({
    accommodation,
    offerState: stayOfferState(accommodation, params, result),
  }))
  const offered = stays
    .filter(({ offerState }) => offerState.status !== "unavailable")
    .toSorted((a, b) => (stayTotalCents(a.offerState) ?? 0) - (stayTotalCents(b.offerState) ?? 0))
  const unavailable = stays.filter(({ offerState }) => offerState.status === "unavailable")

  return {
    params,
    search,
    isLoading: !loaded && !loadError,
    isSearching,
    offered,
    unavailable,
    maxGuests: Math.max(...accommodations.map((accommodation) => accommodation.capacity), FALLBACK_MAX_GUESTS),
    addStay,
    addingId,
    error: addError ?? (loadError || searchError ? strings.stays.couldNotLoad : undefined),
  }
}

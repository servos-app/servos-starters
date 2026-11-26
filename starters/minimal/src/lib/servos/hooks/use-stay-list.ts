import { useState } from "react"
import { useServos } from "../provider"
import { stayOfferState, stayTotalCents } from "../stay-offer"
import type { Accommodation, StaySearchParams } from "../types"
import { useAccommodations } from "./use-accommodations"
import { useCartAction } from "./use-cart-action"
import { useStaySearch } from "./use-stay-search"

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
  const { strings, addItem } = useServos()
  const action = useCartAction({ openCartOnAdd })
  const { accommodations: loaded, error: loadError } = useAccommodations()
  const { params, result, isSearching, error: searchError, search } = useStaySearch({
    initial: initialSearch,
    accommodationIds,
    shared,
  })
  const [addingId, setAddingId] = useState<string>()

  const wanted = accommodationIds && new Set(accommodationIds)
  const accommodations = (loaded ?? []).filter(
    (accommodation) => !wanted || wanted.has(accommodation.public_id),
  )

  const addStay = (accommodation: Accommodation) => {
    const { checkIn, checkOut, adults, children, infants } = params
    if (!checkIn || !checkOut) return Promise.resolve(false)

    setAddingId(accommodation.public_id)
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

  const stays = accommodations.map((accommodation) => ({
    accommodation,
    offerState: stayOfferState(accommodation, params, result, strings.stays),
  }))
  const offered = stays
    .filter(({ offerState }) => offerState.status !== "unavailable")
    .sort((a, b) => (stayTotalCents(a.offerState) ?? 0) - (stayTotalCents(b.offerState) ?? 0))
  const unavailable = stays.filter(({ offerState }) => offerState.status === "unavailable")

  return {
    params,
    search,
    isLoading: !loaded && !loadError,
    isSearching,
    offered,
    unavailable,
    maxGuests: Math.max(
      ...accommodations.map((accommodation) => accommodation.capacity),
      FALLBACK_MAX_GUESTS,
    ),
    addStay,
    addingId: action.isAdding ? addingId : undefined,
    error: action.error ?? (loadError || searchError ? strings.stays.couldNotLoad : undefined),
  }
}

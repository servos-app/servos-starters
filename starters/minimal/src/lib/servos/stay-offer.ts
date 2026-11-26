import type { StayStrings } from "./strings/stays"
import type { Accommodation, Guests, StayOffer, StaySearchResult } from "./types"

export type StayOfferState =
  | { status: "undated" }
  | { status: "available"; offer: StayOffer }
  | { status: "unavailable"; reason: string }

export function stayOfferState(
  accommodation: Accommodation,
  guests: Guests,
  result: StaySearchResult | undefined,
  strings: StayStrings,
): StayOfferState {
  const offer = result?.offers.find(
    (candidate) => candidate.accommodation_id === accommodation.public_id,
  )
  if (!offer) return { status: "undated" }
  if (offer.bookable && offer.total) return { status: "available", offer }

  return {
    status: "unavailable",
    reason: unavailableReason(accommodation, guests, offer, strings),
  }
}

export function stayTotalCents(offerState: StayOfferState) {
  return offerState.status === "available" ? offerState.offer.total?.cents : undefined
}

function unavailableReason(
  accommodation: Accommodation,
  guests: Guests,
  offer: StayOffer,
  strings: StayStrings,
) {
  const party = guests.adults + guests.children
  const nights = offer.nights

  if (party > accommodation.capacity) return strings.forGuestsOnly(accommodation.capacity)
  if (nights && nights < accommodation.min_stay_nights) {
    return strings.minimumNights(accommodation.min_stay_nights)
  }
  if (nights && accommodation.max_stay_nights && nights > accommodation.max_stay_nights) {
    return strings.maximumNights(accommodation.max_stay_nights)
  }
  return strings.notAvailable
}

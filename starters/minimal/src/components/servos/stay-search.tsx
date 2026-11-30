"use client"

import { useAccommodations } from "@servos/react"
import { useState } from "react"

import { useSharedStaySearch } from "@/components/servos/booking-provider"
import { StaySearchBar } from "@/components/servos/stay-search-bar"

const FALLBACK_MAX_GUESTS = 10

export function StaySearch({ maxGuests, className }: { maxGuests?: number; className?: string }) {
  const { params, search } = useSharedStaySearch()
  const { accommodations = [] } = useAccommodations()
  const [datesOpen, setDatesOpen] = useState(false)
  const largest = Math.max(...accommodations.map((accommodation) => accommodation.capacity), FALLBACK_MAX_GUESTS)

  return (
    <div className={className}>
      <StaySearchBar
        value={params}
        maxGuests={maxGuests ?? largest}
        datesOpen={datesOpen}
        onDatesOpenChange={setDatesOpen}
        onSearch={search}
      />
    </div>
  )
}

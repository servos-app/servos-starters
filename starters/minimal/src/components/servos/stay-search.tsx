"use client"

import { useState } from "react"

import { StaySearchBar } from "@/components/servos/stay-search-bar"
import { useAccommodations, useSharedStaySearch } from "@/lib/servos"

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

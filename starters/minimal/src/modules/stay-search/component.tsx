import { useAccommodations, type StaySearchParams } from "@servos/react"
import { useRouter } from "@tanstack/react-router"
import { useState } from "react"

import { useBooking, useSharedStaySearch } from "@/components/servos/booking-provider"
import { StaySearchBar } from "@/components/servos/stay-search-bar"
import { Section } from "@/components/ui/section"
import { useMessages } from "@/i18n/use-locale"

import type { ModuleProps } from "../types"

const FALLBACK_MAX_GUESTS = 10

/** "Book now": a heading and a text, then the date and guest search on a grey band. */
export function StaySearch({ heading, text }: ModuleProps<"module.staySearch">) {
  return (
    <Section tone="band" space="lg">
      <div className="container">
        {(heading || text) && (
          <div className="split mb-12 gap-y-6 md:mb-16">
            {heading && <h2 className="text-title">{heading}</h2>}
            {text && <p className="max-w-[48ch] text-small md:pt-3">{text}</p>}
          </div>
        )}
        <StaySearchForm />
      </div>
    </Section>
  )
}

/** The date and guest search on its own. Searching opens the rooms list with the dates and guests. */
export function StaySearchForm() {
  const router = useRouter()
  const messages = useMessages()
  const { routes } = useBooking()
  const { params, search } = useSharedStaySearch()
  const { accommodations = [] } = useAccommodations()
  const [datesOpen, setDatesOpen] = useState(false)
  const maxGuests = Math.max(...accommodations.map((stay) => stay.capacity), FALLBACK_MAX_GUESTS)

  function onSearch(changes: Partial<StaySearchParams>) {
    const next = { ...params, ...changes }
    search(changes)
    void router.navigate({ href: routes.stays(next) } as Parameters<typeof router.navigate>[0])
  }

  return (
    <StaySearchBar
      value={params}
      maxGuests={maxGuests}
      datesOpen={datesOpen}
      onDatesOpenChange={setDatesOpen}
      onSearch={onSearch}
      submitLabel={messages.search.submit}
    />
  )
}

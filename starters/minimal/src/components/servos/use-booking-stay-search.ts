import { useStaySearch, type StaySearchParams } from "@servos/react"
import { useEffect, useRef } from "react"

import { useSharedStaySearch } from "@/components/servos/booking-provider"

function definedOnly(search: Partial<StaySearchParams> = {}) {
  return Object.fromEntries(
    Object.entries(search).filter(([, value]) => value !== undefined),
  ) as Partial<StaySearchParams>
}

export function useBookingStaySearch({
  initial,
  accommodationIds,
  shared = false,
}: {
  initial?: Partial<StaySearchParams>
  accommodationIds?: string[]
  shared?: boolean
}) {
  const { params, search, isReady } = useSharedStaySearch()
  const appliedInitial = useRef(false)

  useEffect(() => {
    if (!shared || !isReady || appliedInitial.current) return

    appliedInitial.current = true
    const given = definedOnly(initial)
    if (Object.keys(given).length > 0) search(given)
  }, [shared, isReady, initial, search])

  return useStaySearch({
    initial,
    accommodationIds,
    ...(shared ? { params, onSearch: search } : {}),
  })
}

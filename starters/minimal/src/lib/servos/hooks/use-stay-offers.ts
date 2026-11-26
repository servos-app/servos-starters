import { useEffect, useState } from "react"
import { useServos } from "../provider"
import type { StaySearchParams, StaySearchResult } from "../types"

interface Loaded {
  key: string
  result?: StaySearchResult
  error?: Error
}

export function useStayOffers(
  params: StaySearchParams,
  { accommodationIds }: { accommodationIds?: string[] } = {},
) {
  const { client, cart } = useServos()
  const [loaded, setLoaded] = useState<Loaded>()
  const { checkIn, checkOut, adults, children, infants } = params
  const scope = accommodationIds?.join(",")
  const heldItems = cart?.items_count ?? 0
  const isDated = Boolean(checkIn && checkOut)
  const searchKey = [checkIn, checkOut, adults, children, infants, scope].join(":")

  useEffect(() => {
    if (!checkIn || !checkOut) return

    let cancelled = false
    client
      .staySearch({
        checkIn,
        checkOut,
        adults,
        children,
        infants,
        accommodationIds: scope ? scope.split(",") : undefined,
      })
      .then((result) => {
        if (!cancelled) setLoaded({ key: searchKey, result })
      })
      .catch((error: Error) => {
        if (!cancelled) setLoaded({ key: searchKey, error })
      })
    return () => {
      cancelled = true
    }
  }, [client, checkIn, checkOut, adults, children, infants, scope, searchKey, heldItems])

  const current = isDated && loaded?.key === searchKey ? loaded : undefined

  return {
    result: current?.result,
    isSearching: isDated && !current,
    error: current?.error,
  }
}

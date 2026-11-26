import { useEffect, useRef, useState } from "react"
import { useSharedStaySearch } from "../provider"
import type { StaySearchParams } from "../types"
import { useStayOffers } from "./use-stay-offers"

const DEFAULT_SEARCH: StaySearchParams = { adults: 2, children: 0, infants: 0 }

function definedOnly(search: Partial<StaySearchParams> = {}) {
  return Object.fromEntries(
    Object.entries(search).filter(([, value]) => value !== undefined),
  ) as Partial<StaySearchParams>
}

export function useStaySearch({
  initial,
  accommodationIds,
  shared = false,
}: {
  initial?: Partial<StaySearchParams>
  accommodationIds?: string[]
  shared?: boolean
} = {}) {
  const { params: sharedParams, search: searchShared, isReady } = useSharedStaySearch()
  const [localParams, setLocalParams] = useState<StaySearchParams>({
    ...DEFAULT_SEARCH,
    ...definedOnly(initial),
  })
  const appliedInitial = useRef(false)

  useEffect(() => {
    if (!shared || !isReady || appliedInitial.current) return

    appliedInitial.current = true
    const given = definedOnly(initial)
    if (Object.keys(given).length > 0) searchShared(given)
  }, [shared, isReady, initial, searchShared])

  const params = shared ? sharedParams : localParams
  const search = shared
    ? searchShared
    : (changes: Partial<StaySearchParams>) =>
        setLocalParams((current) => ({ ...current, ...changes }))

  return { params, search, ...useStayOffers(params, { accommodationIds }) }
}

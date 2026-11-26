import { useEffect, useState } from "react"
import { useServos } from "../provider"
import type { ServiceAvailabilityDate } from "../types"

export function useServiceAvailability({
  serviceId,
  variantId,
  startDate,
  endDate,
  resourceId,
  seats,
  enabled = true,
}: {
  serviceId: string | undefined
  variantId: string | undefined
  startDate: string
  endDate: string
  resourceId?: string
  seats?: number
  enabled?: boolean
}) {
  const { client, cart } = useServos()
  const [loaded, setLoaded] = useState<{ key: string; dates?: ServiceAvailabilityDate[]; error?: Error }>()
  const heldItems = cart?.items_count ?? 0
  const key = [serviceId, variantId, startDate, endDate, resourceId, seats].join(":")

  useEffect(() => {
    if (!enabled || !serviceId || !variantId) return

    let cancelled = false
    client
      .serviceAvailability({ serviceId, variantId, startDate, endDate, resourceId, seats })
      .then((dates) => {
        if (!cancelled) setLoaded({ key, dates })
      })
      .catch((error: Error) => {
        if (!cancelled) setLoaded({ key, error })
      })
    return () => {
      cancelled = true
    }
  }, [client, enabled, serviceId, variantId, startDate, endDate, resourceId, seats, key, heldItems])

  const current = loaded?.key === key ? loaded : undefined

  return {
    dates: current?.dates,
    error: current?.error,
    isLoading: enabled && Boolean(serviceId && variantId) && !current,
  }
}

import { useEffect, useState } from "react"
import type { ServosClient } from "../client"
import { useServos } from "../provider"

const caches = new WeakMap<ServosClient, Map<string, Promise<unknown>>>()

export function loadCached<T>(
  client: ServosClient,
  key: string,
  load: (client: ServosClient) => Promise<T>,
) {
  const cache = caches.get(client) ?? new Map<string, Promise<unknown>>()
  caches.set(client, cache)

  const cached = cache.get(key)
  if (cached) return cached as Promise<T>

  const loading = load(client)
  cache.set(key, loading)
  loading.catch(() => cache.delete(key))
  return loading
}

export function useResource<T>(
  key: string | null,
  load: (client: ServosClient) => Promise<T>,
) {
  const { client } = useServos()
  const [loaded, setLoaded] = useState<{ key: string; data?: T; error?: Error }>()

  useEffect(() => {
    if (key === null) return

    let cancelled = false
    loadCached(client, key, load)
      .then((data) => {
        if (!cancelled) setLoaded({ key, data })
      })
      .catch((error: Error) => {
        if (!cancelled) setLoaded({ key, error })
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, key])

  const current = loaded?.key === key ? loaded : undefined

  return {
    data: current?.data,
    error: current?.error,
    isLoading: key !== null && !current,
  }
}

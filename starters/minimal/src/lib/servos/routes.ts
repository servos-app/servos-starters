import type { StaySearchParams } from "./types"

export interface ServosRoutes {
  home: () => string
  stays: (search?: Partial<StaySearchParams>) => string
  stay: (id: string, search?: Partial<StaySearchParams>) => string
  experiences: () => string
  experience: (id: string) => string
  events: () => string
  event: (id: string) => string
  passes: () => string
  pass: (id: string) => string
  packages: () => string
  package: (id: string) => string
}

export function staySearchQuery(search: Partial<StaySearchParams> = {}) {
  const query = new URLSearchParams()
  if (search.checkIn && search.checkOut) {
    query.set("check_in", search.checkIn)
    query.set("check_out", search.checkOut)
  }
  if (search.adults) query.set("adults", String(search.adults))
  if (search.children) query.set("children", String(search.children))
  if (search.infants) query.set("infants", String(search.infants))

  const serialized = query.toString()
  return serialized ? `?${serialized}` : ""
}

export function staySearchFromQuery(query: URLSearchParams): Partial<StaySearchParams> {
  const number = (name: string) => (query.has(name) ? Number(query.get(name)) : undefined)
  const search: Partial<StaySearchParams> = {
    checkIn: query.get("check_in") ?? undefined,
    checkOut: query.get("check_out") ?? undefined,
    adults: number("adults"),
    children: number("children"),
    infants: number("infants"),
  }
  return Object.fromEntries(
    Object.entries(search).filter(([, value]) => value !== undefined),
  ) as Partial<StaySearchParams>
}

export function defaultRoutes(basePath: string): ServosRoutes {
  const base = basePath.replace(/\/$/, "")

  return {
    home: () => base || "/",
    stays: (search) => `${base}/stays${staySearchQuery(search)}`,
    stay: (id, search) => `${base}/stays/${id}${staySearchQuery(search)}`,
    experiences: () => `${base}/experiences`,
    experience: (id) => `${base}/experiences/${id}`,
    events: () => `${base}/events`,
    event: (id) => `${base}/events/${id}`,
    passes: () => `${base}/passes`,
    pass: (id) => `${base}/passes/${id}`,
    packages: () => `${base}/packages`,
    package: (id) => `${base}/packages/${id}`,
  }
}

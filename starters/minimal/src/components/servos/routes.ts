import { staySearchQuery, type StaySearchParams } from "@servos/react"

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

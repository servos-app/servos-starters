import type { PriceRange, ServosEvent } from "../types"
import { useResource } from "./use-resource"

export function useOrganization() {
  const { data, ...state } = useResource("organization", (client) => client.organization())
  return { organization: data, ...state }
}

export function useAccommodation(id: string | undefined) {
  const { data, ...state } = useResource(id ? `accommodation:${id}` : null, (client) =>
    client.accommodation(id!),
  )
  return { accommodation: data, ...state }
}

export function useServices() {
  const { data, ...state } = useResource("services", (client) => client.services())
  return { services: data, ...state }
}

export function useService(id: string | undefined) {
  const { data, ...state } = useResource(id ? `service:${id}` : null, (client) =>
    client.service(id!),
  )
  return { service: data, ...state }
}

function isUpcoming(event: ServosEvent) {
  return new Date(event.dtend).getTime() > Date.now()
}

export function useEvents({ includePast = false }: { includePast?: boolean } = {}) {
  const { data, ...state } = useResource("events", (client) => client.events())
  const events = data
    ?.filter((event) => includePast || isUpcoming(event))
    .sort((a, b) => a.dtstart.localeCompare(b.dtstart))
  return { events, ...state }
}

export function useEvent(id: string | undefined) {
  const { data, ...state } = useResource(id ? `event:${id}` : null, (client) => client.event(id!))
  return { event: data, ...state }
}

export function usePasses() {
  const { data, ...state } = useResource("passes", (client) => client.passes())
  return { passes: data, ...state }
}

export function usePass(id: string | undefined) {
  const { data, ...state } = useResource(id ? `pass:${id}` : null, (client) => client.pass(id!))
  return { pass: data, ...state }
}

export function usePackages() {
  const { data, ...state } = useResource("packages", (client) => client.packages())
  return { packages: data, ...state }
}

export function usePackage(id: string | undefined) {
  const { data, ...state } = useResource(id ? `package:${id}` : null, (client) =>
    client.package(id!),
  )
  return { servosPackage: data, ...state }
}

export function priceRange(prices: { price: PriceRange["min"] }[]): PriceRange | undefined {
  if (prices.length === 0) return undefined

  const sorted = [...prices].sort((a, b) => a.price.cents - b.price.cents)
  const [min, max] = [sorted[0].price, sorted[sorted.length - 1].price]
  return { min, max, from: min.cents !== max.cents }
}

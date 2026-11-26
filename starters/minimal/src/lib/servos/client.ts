import type {
  Accommodation,
  Organization,
  Pass,
  Service,
  ServiceAvailabilityDate,
  ServosEvent,
  AvailabilityDate,
  Cart,
  CartItemParams,
  CartPackageParams,
  Package,
  PackageDetail,
  PackageSearch,
  PackageSearchParams,
  Guests,
  StaySearchResult,
} from "./types"

export const DEFAULT_BASE_URL = "https://api.servos.dk/store/v0"

type Query = Record<string, string | number | string[] | undefined>

interface ErrorBody {
  error?: string
}

export class ServosError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ServosError"
    this.status = status
  }
}

function queryString(query: Query) {
  const search = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined) return
    if (Array.isArray(value)) value.forEach((entry) => search.append(key, entry))
    else search.set(key, String(value))
  })
  const serialized = search.toString()
  return serialized ? `?${serialized}` : ""
}

function errorMessage(body: ErrorBody, status: number) {
  return body.error ?? `Request failed (${status})`
}

function keyedQuery(name: string, values: Record<string, string>): Query {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [`${name}[${key}]`, value]))
}

function occupancyQuery(guests: Guests): Query {
  return {
    "occupancy[adults]": guests.adults,
    "occupancy[children]": guests.children,
    "occupancy[infants]": guests.infants,
  }
}

export function createClient({
  apiKey,
  baseUrl = DEFAULT_BASE_URL,
}: {
  apiKey: string
  baseUrl?: string
}) {
  async function request<T>(
    path: string,
    { method = "GET", query = {}, body }: { method?: string; query?: Query; body?: unknown } = {},
  ) {
    const response = await fetch(`${baseUrl}${path}${queryString(query)}`, {
      method,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    if (!response.ok) {
      const failure = (await response.json().catch(() => ({}))) as ErrorBody
      throw new ServosError(errorMessage(failure, response.status), response.status)
    }

    return (await response.json()) as T
  }

  const one = <T>(path: string, key: string) =>
    request<Record<string, T>>(path).then((body) => body[key])

  return {
    organization: () => one<Organization>("/organization", "organization"),

    accommodation: (id: string) => one<Accommodation>(`/accommodations/${id}`, "accommodation"),

    services: () => one<Service[]>("/services", "services"),
    service: (id: string) => one<Service>(`/services/${id}`, "service"),

    serviceAvailability: ({
      serviceId,
      variantId,
      startDate,
      endDate,
      resourceId,
      seats,
    }: {
      serviceId: string
      variantId: string
      startDate: string
      endDate: string
      resourceId?: string
      seats?: number
    }) =>
      request<{ dates: ServiceAvailabilityDate[] }>("/services/availabilities", {
        query: {
          service_id: serviceId,
          variant_id: variantId,
          start_date: startDate,
          end_date: endDate,
          resource_id: resourceId,
          seats,
        },
      }).then((body) => body.dates),

    events: () => one<ServosEvent[]>("/events", "events"),
    event: (id: string) => one<ServosEvent>(`/events/${id}`, "event"),

    packages: () => one<Package[]>("/packages", "packages"),
    package: (id: string) => one<PackageDetail>(`/packages/${id}`, "package"),

    packageSearch: ({
      packageId,
      checkInDate,
      checkOutDate,
      guests,
      choices = {},
      extraComponentIds,
      slots = {},
    }: PackageSearchParams) =>
      request<{ search: PackageSearch }>(`/packages/${packageId}/search`, {
        query: {
          check_in_date: checkInDate,
          check_out_date: checkOutDate,
          guests,
          "extra_component_ids[]": extraComponentIds,
          ...keyedQuery("choices", choices),
          ...keyedQuery("slots", slots),
        },
      }).then((body) => body.search),

    packageClosedDays: ({
      packageId,
      guests,
      choices = {},
    }: Pick<PackageSearchParams, "packageId" | "guests" | "choices">) =>
      request<{ closed_days: string[] | null }>(`/packages/${packageId}/closed_days`, {
        query: { guests, ...keyedQuery("choices", choices) },
      }).then((body) => body.closed_days ?? []),

    passes: () => one<Pass[]>("/passes", "passes"),
    pass: (id: string) => one<Pass>(`/passes/${id}`, "pass"),

    accommodations: () =>
      request<{ accommodations: Accommodation[] }>("/accommodations").then(
        (body) => body.accommodations,
      ),

    staySearch: ({
      checkIn,
      checkOut,
      accommodationIds,
      ...guests
    }: Guests & { checkIn: string; checkOut: string; accommodationIds?: string[] }) =>
      request<{ stay_search: StaySearchResult }>("/accommodations/stay_search", {
        query: {
          check_in: checkIn,
          check_out: checkOut,
          ...guests,
          "accommodation_ids[]": accommodationIds,
        },
      }).then((body) => body.stay_search),

    availabilityDates: ({
      startDate,
      endDate,
      guests,
      accommodationIds,
    }: {
      startDate: string
      endDate: string
      guests: Guests
      accommodationIds?: string[]
    }) =>
      request<{ dates: AvailabilityDate[] }>("/accommodations/availability_dates", {
        query: {
          start_date: startDate,
          end_date: endDate,
          "include[]": ["stay_length"],
          "accommodation_ids[]": accommodationIds,
          ...occupancyQuery(guests),
        },
      }).then((body) => body.dates),

    createCart: () =>
      request<{ cart: Cart }>("/carts", { method: "POST" }).then((body) => body.cart),

    cart: (id: string) =>
      request<{ cart: Cart }>(`/carts/${id}`).then((body) => body.cart),

    addCartItem: (cartId: string, item: CartItemParams) =>
      request<{ cart: Cart }>(`/carts/${cartId}/items`, {
        method: "POST",
        body: { cart_item: item },
      }).then((body) => body.cart),

    addCartPackage: (cartId: string, params: CartPackageParams) =>
      request<{ cart: Cart }>(`/carts/${cartId}/packages`, {
        method: "POST",
        body: { package: params },
      }).then((body) => body.cart),

    removeCartPackage: (cartId: string, cartPackageId: string) =>
      request<{ cart: Cart }>(`/carts/${cartId}/packages/${cartPackageId}`, {
        method: "DELETE",
      }).then((body) => body.cart),

    removeCartItem: (cartId: string, itemId: string) =>
      request<{ cart: Cart }>(`/carts/${cartId}/items/${itemId}`, {
        method: "DELETE",
      }).then((body) => body.cart),
  }
}

export type ServosClient = ReturnType<typeof createClient>

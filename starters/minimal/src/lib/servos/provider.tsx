import {
  createContext,
  type ElementType,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import type { ServosAnalyticsEvent } from "./analytics"
import { createClient, type ServosClient } from "./client"
import {
  resolveStrings,
  type Locale,
  type StringOverrides,
  type Strings,
} from "./strings"
import { loadCached } from "./hooks/use-resource"
import { defaultRoutes, type ServosRoutes } from "./routes"
import { createCartStore } from "./store/cart-store"
import { createStaySearchStore } from "./store/stay-search-store"
import { venueToday } from "./lib/venue-day"
import type { Cart, CartItemParams, CartPackageParams, StaySearchParams } from "./types"

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- framework links (Next, Remix) widen href beyond string
export type LinkComponent = ElementType<any>

interface ServosContextValue {
  client: ServosClient
  locale: Locale
  strings: Strings
  timeZone: string
  routes: ServosRoutes
  linkComponent: LinkComponent
  cart: Cart | null
  isCartLoading: boolean
  cartOpen: boolean
  openCart: () => void
  closeCart: () => void
  refreshCart: () => Promise<void>
  addItem: (item: CartItemParams) => Promise<void>
  removeItem: (itemId: string) => Promise<void>
  addPackage: (params: CartPackageParams) => Promise<void>
  removePackage: (cartPackageId: string) => Promise<void>
  trackBeginCheckout: () => void
  staySearch: StaySearchParams
  staySearchReady: boolean
  searchStays: (changes: Partial<StaySearchParams>) => void
}

const ServosContext = createContext<ServosContextValue | undefined>(undefined)

export function ServosProvider({
  apiKey,
  baseUrl,
  locale = "en",
  strings: stringOverrides,
  timeZone: timeZoneOverride,
  basePath = "/book",
  routes: routeOverrides,
  linkComponent = "a",
  onEvent,
  children,
}: {
  apiKey: string
  baseUrl?: string
  locale?: Locale
  strings?: StringOverrides
  timeZone?: string
  basePath?: string
  routes?: Partial<ServosRoutes>
  linkComponent?: LinkComponent
  onEvent?: (event: ServosAnalyticsEvent) => void
  children: ReactNode
}) {
  const client = useMemo(() => createClient({ apiKey, baseUrl }), [apiKey, baseUrl])
  const strings = useMemo(
    () => resolveStrings(locale, stringOverrides),
    [locale, stringOverrides],
  )
  const routes = useMemo(
    () => ({ ...defaultRoutes(basePath), ...routeOverrides }),
    [basePath, routeOverrides],
  )
  const [venueTimeZone, setVenueTimeZone] = useState<string>()
  const timeZone =
    timeZoneOverride ?? venueTimeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone

  useEffect(() => {
    if (timeZoneOverride) return

    let cancelled = false
    loadCached(client, "organization", (api) => api.organization())
      .then((organization) => {
        if (!cancelled) setVenueTimeZone(organization.time_zone)
      })
      .catch((error: unknown) => console.error(error))
    return () => {
      cancelled = true
    }
  }, [client, timeZoneOverride])

  const cartStore = useMemo(
    () => createCartStore({ client, storageKey: `servos:cart:${apiKey.slice(-8)}` }),
    [client, apiKey],
  )
  const staySearchStore = useMemo(
    () => createStaySearchStore(`servos:stay-search:${apiKey.slice(-8)}`),
    [apiKey],
  )
  const cartState = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot,
  )
  const staySearchState = useSyncExternalStore(
    staySearchStore.subscribe,
    staySearchStore.getSnapshot,
    staySearchStore.getServerSnapshot,
  )

  useEffect(() => {
    cartStore.setEventListener(onEvent)
  }, [cartStore, onEvent])

  useEffect(() => cartStore.start(), [cartStore])

  const today = venueToday(timeZone)
  const staySearch = useMemo(() => {
    const { params } = staySearchState
    return params.checkIn && params.checkIn < today
      ? { ...params, checkIn: undefined, checkOut: undefined }
      : params
  }, [staySearchState, today])

  const value: ServosContextValue = {
    client,
    locale,
    strings,
    timeZone,
    routes,
    linkComponent,
    cart: cartState.cart,
    isCartLoading: cartState.isLoading,
    cartOpen: cartState.isOpen,
    openCart: cartStore.open,
    closeCart: cartStore.close,
    refreshCart: cartStore.refresh,
    addItem: cartStore.addItem,
    removeItem: cartStore.removeItem,
    addPackage: cartStore.addPackage,
    removePackage: cartStore.removePackage,
    trackBeginCheckout: cartStore.trackBeginCheckout,
    staySearch,
    staySearchReady: staySearchState.isReady,
    searchStays: staySearchStore.search,
  }

  return <ServosContext.Provider value={value}>{children}</ServosContext.Provider>
}

export function useServos() {
  const context = useContext(ServosContext)
  if (context === undefined) {
    throw new Error("Servos components must be inside <ServosProvider>")
  }
  return context
}

export function useCart() {
  const {
    cart,
    isCartLoading,
    cartOpen,
    openCart,
    closeCart,
    refreshCart,
    addItem,
    removeItem,
    addPackage,
    removePackage,
    trackBeginCheckout,
  } = useServos()
  return {
    cart,
    isLoading: isCartLoading,
    isOpen: cartOpen,
    open: openCart,
    close: closeCart,
    refresh: refreshCart,
    addItem,
    removeItem,
    addPackage,
    removePackage,
    trackBeginCheckout,
  }
}

export function useSharedStaySearch() {
  const { staySearch, staySearchReady, searchStays } = useServos()
  return { params: staySearch, search: searchStays, isReady: staySearchReady }
}

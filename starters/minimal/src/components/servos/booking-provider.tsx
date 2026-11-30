import { useCart, useServos, useVenueToday, type StaySearchParams } from "@servos/react"
import {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithRef,
  type ComponentType,
  type ReactNode,
} from "react"

import { defaultRoutes, type ServosRoutes } from "@/components/servos/routes"
import { createStaySearchStore } from "@/components/servos/stay-search-store"
import { resolveStrings, type Language, type StringOverrides, type Strings } from "@/components/servos/strings"

/** The site's link for the addresses the booking widgets build ("/nb/book/stays?adults=2"). */
export type LinkComponent = "a" | ComponentType<ComponentPropsWithRef<"a"> & { href: string }>

interface BookingContextValue {
  language: Language
  strings: Strings
  routes: ServosRoutes
  linkComponent: LinkComponent
  cartOpen: boolean
  openCart: () => void
  closeCart: () => void
  staySearch: StaySearchParams
  staySearchReady: boolean
  searchStays: (changes: Partial<StaySearchParams>) => void
}

const BookingContext = createContext<BookingContextValue | undefined>(undefined)

/**
 * What the booking widgets share: their text, the booking addresses, the site's link,
 * whether the cart is open, and the stay search that every stay widget reads.
 * Goes inside `ServosProvider` and `CartProvider`.
 */
export function BookingProvider({
  language,
  strings: stringOverrides,
  basePath = "/book",
  routes: routeOverrides,
  linkComponent = "a",
  children,
}: {
  language: Language
  strings?: StringOverrides
  basePath?: string
  routes?: Partial<ServosRoutes>
  linkComponent?: LinkComponent
  children: ReactNode
}) {
  const { apiKey } = useServos()
  const { trackViewCart } = useCart()
  const today = useVenueToday().key
  const strings = useMemo(() => resolveStrings(language, stringOverrides), [language, stringOverrides])
  const routes = useMemo(() => ({ ...defaultRoutes(basePath), ...routeOverrides }), [basePath, routeOverrides])
  const [cartOpen, setCartOpen] = useState(false)
  const staySearchStore = useMemo(() => createStaySearchStore(`servos:stay-search:${apiKey.slice(-8)}`), [apiKey])
  const staySearchState = useSyncExternalStore(
    staySearchStore.subscribe,
    staySearchStore.getSnapshot,
    staySearchStore.getServerSnapshot,
  )
  const staySearch = useMemo(() => {
    const { params } = staySearchState
    return params.checkIn && params.checkIn < today ? { ...params, checkIn: undefined, checkOut: undefined } : params
  }, [staySearchState, today])

  const value = useMemo<BookingContextValue>(
    () => ({
      language,
      strings,
      routes,
      linkComponent,
      cartOpen,
      openCart: () => {
        setCartOpen(true)
        trackViewCart()
      },
      closeCart: () => setCartOpen(false),
      staySearch,
      staySearchReady: staySearchState.isReady,
      searchStays: staySearchStore.search,
    }),
    [language, strings, routes, linkComponent, cartOpen, trackViewCart, staySearch, staySearchState, staySearchStore],
  )

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

export function useBooking() {
  const context = useContext(BookingContext)
  if (context === undefined) {
    throw new Error("SERVOS booking components must be inside <BookingProvider>")
  }
  return context
}

export function useSharedStaySearch() {
  const { staySearch, staySearchReady, searchStays } = useBooking()
  return { params: staySearch, search: searchStays, isReady: staySearchReady }
}

export function useAddedHandler({ openCartOnAdd = true, onAdded }: { openCartOnAdd?: boolean; onAdded?: () => void }) {
  const { openCart } = useBooking()

  return (added: boolean) => {
    if (added) {
      if (openCartOnAdd) openCart()
      onAdded?.()
    }
    return added
  }
}

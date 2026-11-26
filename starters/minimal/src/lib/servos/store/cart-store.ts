import type { ServosAnalyticsEvent } from "../analytics"
import { ServosError, type ServosClient } from "../client"
import type { Cart, CartItemParams, CartPackageParams } from "../types"

export interface CartState {
  cart: Cart | null
  isLoading: boolean
  isOpen: boolean
}

const INITIAL_STATE: CartState = { cart: null, isLoading: false, isOpen: false }

function storedCartId(key: string) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function storeCartId(key: string, id: string | null) {
  try {
    if (id) window.localStorage.setItem(key, id)
    else window.localStorage.removeItem(key)
  } catch {
    return
  }
}

export function createCartStore({
  client,
  storageKey,
}: {
  client: ServosClient
  storageKey: string
}) {
  let state = INITIAL_STATE
  let pending = 0
  let onEvent: ((event: ServosAnalyticsEvent) => void) | undefined
  const listeners = new Set<() => void>()

  const update = (changes: Partial<CartState>) => {
    state = { ...state, ...changes }
    listeners.forEach((notify) => notify())
  }

  const keep = (next: Cart | null) => {
    const active = next?.status === "active" ? next : null
    storeCartId(storageKey, active?.id ?? null)
    update({ cart: active })
    return active
  }

  const track = async (work: () => Promise<void>) => {
    pending += 1
    update({ isLoading: true })
    try {
      await work()
    } finally {
      pending -= 1
      update({ isLoading: pending > 0 })
    }
  }

  const refresh = () =>
    track(async () => {
      const id = storedCartId(storageKey)
      if (!id) {
        keep(null)
        return
      }

      try {
        keep(await client.cart(id))
      } catch (error) {
        if (error instanceof ServosError && error.status === 404) keep(null)
        else throw error
      }
    })

  const add = (work: (cartId: string) => Promise<Cart>) =>
    track(async () => {
      const id = storedCartId(storageKey) ?? (await client.createCart()).id
      storeCartId(storageKey, id)
      const heldIds = new Set(state.cart?.items.map((held) => held.public_id))
      const next = keep(await work(id))
      next?.items
        .filter((held) => !heldIds.has(held.public_id))
        .forEach((added) => onEvent?.({ type: "add_to_cart", item: added, cart: next }))
    })

  const refreshQuietly = () => {
    refresh().catch((error: unknown) => console.error(error))
  }

  return {
    subscribe(notify: () => void) {
      listeners.add(notify)
      return () => {
        listeners.delete(notify)
      }
    },

    getSnapshot: () => state,

    getServerSnapshot: () => INITIAL_STATE,

    setEventListener(listener: ((event: ServosAnalyticsEvent) => void) | undefined) {
      onEvent = listener
    },

    start() {
      const refreshWhenVisible = () => {
        if (document.visibilityState === "visible") refreshQuietly()
      }
      refreshQuietly()
      document.addEventListener("visibilitychange", refreshWhenVisible)
      return () => document.removeEventListener("visibilitychange", refreshWhenVisible)
    },

    refresh,

    addItem: (item: CartItemParams) => add((id) => client.addCartItem(id, item)),

    addPackage: (params: CartPackageParams) => add((id) => client.addCartPackage(id, params)),

    removePackage: (cartPackageId: string) =>
      track(async () => {
        const held = state.cart
        if (!held) return

        const itemIds = new Set(
          held.packages?.find((carted) => carted.public_id === cartPackageId)?.item_ids,
        )
        const next = keep(await client.removeCartPackage(held.id, cartPackageId))
        held.items
          .filter((item) => itemIds.has(item.public_id))
          .forEach((item) => onEvent?.({ type: "remove_from_cart", item, cart: next }))
      }),

    removeItem: (itemId: string) =>
      track(async () => {
        const held = state.cart
        if (!held) return

        const removed = held.items.find((item) => item.public_id === itemId)
        const next = keep(await client.removeCartItem(held.id, itemId))
        if (removed) onEvent?.({ type: "remove_from_cart", item: removed, cart: next })
      }),

    open() {
      update({ isOpen: true })
      const held = state.cart
      if (held && held.items_count > 0) onEvent?.({ type: "view_cart", cart: held })
    },

    close() {
      update({ isOpen: false })
    },

    trackBeginCheckout() {
      const held = state.cart
      if (held && held.items_count > 0) onEvent?.({ type: "begin_checkout", cart: held })
    },
  }
}

export type CartStore = ReturnType<typeof createCartStore>

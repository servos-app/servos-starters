import type { Cart, CartItem } from "./types"

export type ServosAnalyticsEvent =
  | { type: "add_to_cart"; item: CartItem; cart: Cart }
  | { type: "remove_from_cart"; item: CartItem; cart: Cart | null }
  | { type: "view_cart"; cart: Cart }
  | { type: "begin_checkout"; cart: Cart }

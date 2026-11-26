import { useState } from "react"
import { useServos } from "../provider"
import type { Pass } from "../types"
import { useCartAction } from "./use-cart-action"

const MAX_PASSES = 10

export function usePassPurchase(
  pass: Pass | undefined,
  { openCartOnAdd = true, onAdded }: { openCartOnAdd?: boolean; onAdded?: () => void } = {},
) {
  const { addItem } = useServos()
  const action = useCartAction({ openCartOnAdd, onAdded })
  const [quantity, setQuantityState] = useState(1)

  const setQuantity = (next: number) => setQuantityState(Math.min(Math.max(1, next), MAX_PASSES))

  const addToCart = () => {
    if (!pass) return Promise.resolve(false)

    return action
      .run(() =>
        addItem({ type: "pass", attributes: { pass_product_id: pass.public_id, quantity } }),
      )
      .then((added) => {
        if (added) setQuantityState(1)
        return added
      })
  }

  return { quantity, setQuantity, min: 1, max: MAX_PASSES, addToCart,
    isAdding: action.isAdding,
    error: action.error,
  }
}

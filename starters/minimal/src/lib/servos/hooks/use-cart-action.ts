import { useState } from "react"
import { useServos } from "../provider"

export function useCartAction({
  openCartOnAdd = true,
  onAdded,
}: {
  openCartOnAdd?: boolean
  onAdded?: () => void
} = {}) {
  const { openCart } = useServos()
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string>()

  const run = (work: () => Promise<unknown>) => {
    setIsAdding(true)
    setError(undefined)

    return work()
      .then(
        () => {
          if (openCartOnAdd) openCart()
          onAdded?.()
          return true
        },
        (failure: unknown) => {
          setError(failure instanceof Error ? failure.message : String(failure))
          return false
        },
      )
      .finally(() => setIsAdding(false))
  }

  return { isAdding, error, run }
}

import { useEffect, useRef, useState } from "react"
import { useServos } from "../provider"
import type { CartStrings } from "../strings/cart"

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const URGENT_BELOW = 3 * MINUTE
const SOON_BELOW = 5 * MINUTE

function formatRemaining(remaining: number, strings: CartStrings) {
  const hours = Math.floor(remaining / HOUR)
  const minutes = Math.floor((remaining % HOUR) / MINUTE)
  const seconds = Math.floor((remaining % MINUTE) / SECOND)

  if (hours >= 24) {
    const days = Math.floor(hours / 24)
    const restHours = hours % 24
    return restHours === 0
      ? strings.days(days)
      : `${strings.days(days)}, ${strings.hours(restHours)}`
  }
  if (hours >= 1) {
    return minutes === 0
      ? strings.hours(hours)
      : `${strings.hours(hours)}, ${strings.minutesShort(minutes)}`
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`
}

export function useCountdown(
  expiresAt: string,
  { onExpired, totalDuration }: { onExpired?: () => void; totalDuration?: number } = {},
) {
  const strings = useServos().strings.cart
  const [now, setNow] = useState(() => Date.now())
  const [startedAt] = useState(now)
  const onExpiredRef = useRef(onExpired)
  const expiresAtTime = new Date(expiresAt).getTime()
  const remaining = Math.max(0, expiresAtTime - now)
  const isExpired = remaining === 0

  useEffect(() => {
    onExpiredRef.current = onExpired
  }, [onExpired])

  useEffect(() => {
    if (isExpired) return

    const interval = setInterval(() => setNow(Date.now()), SECOND)
    return () => clearInterval(interval)
  }, [isExpired])

  useEffect(() => {
    if (isExpired) onExpiredRef.current?.()
  }, [isExpired, expiresAt])

  const total = totalDuration ?? Math.max(0, expiresAtTime - startedAt)
  const urgency: "calm" | "soon" | "urgent" =
    remaining < URGENT_BELOW ? "urgent" : remaining < SOON_BELOW ? "soon" : "calm"

  return {
    remaining,
    isExpired,
    fraction: total > 0 ? Math.min(1, remaining / total) : 0,
    label: formatRemaining(remaining, strings),
    urgency,
  }
}

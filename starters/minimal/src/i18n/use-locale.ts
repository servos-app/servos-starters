import { useParams } from "@tanstack/react-router"

import { defaultLocale, isLocale, type Locale } from "./config"
import { messages } from "./messages"

/**
 * The language of the current page. The URL is the only place the language lives:
 * not in a store, not in localStorage.
 */
export function useLocale(): Locale {
  const { locale } = useParams({ strict: false })
  return isLocale(locale) ? locale : defaultLocale
}

export function useMessages() {
  return messages[useLocale()]
}

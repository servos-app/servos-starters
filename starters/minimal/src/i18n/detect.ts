import { createIsomorphicFn } from "@tanstack/react-start"
import { getRequestHeader } from "@tanstack/react-start/server"

import { defaultLocale, isLocale, type Locale } from "./config"

/**
 * Picks the best site language from an Accept-Language value,
 * for example "nb-NO,nb;q=0.9,en;q=0.8". Falls back to the default language.
 */
export function pickLocale(acceptLanguage: string | null | undefined): Locale {
  const ranked = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag = "", ...params] = part.trim().split(";")
      const quality = params.find((param) => param.trim().startsWith("q="))
      return { tag: tag.toLowerCase(), q: quality ? Number(quality.trim().slice(2)) : 1 }
    })
    .filter((entry) => entry.tag && entry.q > 0)
    .toSorted((a, b) => b.q - a.q)

  for (const { tag } of ranked) {
    if (isLocale(tag)) return tag
    const primary = tag.split("-")[0]
    if (isLocale(primary)) return primary
  }
  return defaultLocale
}

/** The visitor's language: from the request on the server, from the browser on the client. */
export const detectLocale = createIsomorphicFn()
  .server(() => pickLocale(getRequestHeader("accept-language")))
  .client(() => pickLocale(navigator.languages.join(",")))

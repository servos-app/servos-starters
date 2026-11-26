import { useLocation, useMatches } from "@tanstack/react-router"

import { isLocale, languages, locales, type Language, type Locale } from "./config"

/** The address of the same page in other languages, for the language switcher and hreflang. */
export type Alternates = Partial<Record<Locale, string>>

/** Pages that exist in every language under the same path, like `/nb/book/stays` and `/en/book/stays`. */
export function everyLocale(rest: string): Alternates {
  return Object.fromEntries(locales.map((locale) => [locale, `/${locale}${rest}`]))
}

/** Sanity translations (language + slug) as addresses. */
export function fromTranslations(
  translations: ({ language: string | null; slug: string | null } | null)[] | null | undefined,
): Alternates {
  const alternates: Alternates = {}
  for (const translation of translations ?? []) {
    if (translation && isLocale(translation.language) && translation.slug) {
      alternates[translation.language] = `/${translation.language}/${translation.slug}`
    }
  }
  return alternates
}

function swapLocale(pathname: string, locale: Locale) {
  const [, , ...rest] = pathname.split("/")
  return ["", locale, ...rest].join("/")
}

/**
 * Where each language's link in the switcher goes.
 * A route loader can return `alternates` (Sanity pages do). Without it, the path stays the same
 * and only the language changes. A language with no translation goes to its front page.
 */
export function useLanguageLinks(): { language: Language; href: string }[] {
  const matches = useMatches()
  const { pathname, searchStr } = useLocation()

  const fromLoader = matches
    .toReversed()
    .map((match) => (match.loaderData && "alternates" in match.loaderData ? match.loaderData.alternates : undefined))
    .find(Boolean)

  return languages.map((language) => ({
    language,
    href: fromLoader
      ? (fromLoader[language.code] ?? `/${language.code}`)
      : swapLocale(pathname, language.code) + searchStr,
  }))
}

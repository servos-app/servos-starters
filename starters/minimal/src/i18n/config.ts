/**
 * The languages the site is published in. The first one is the default.
 * Routes, Studio, the SERVOS kit, the sitemap and hreflang all read this list.
 *
 * To add a language:
 * 1. Add it here.
 * 2. Add `src/i18n/messages/<code>.ts` and list it in `src/i18n/messages/index.ts`.
 * 3. Create its Home and Navigation in Studio, or run `npm run seed`.
 *
 * `intl` sets the dates and prices on the booking pages. `servos` is the language of the booking
 * widgets' own text (`src/components/servos/strings`), which has `en` and `nb` today.
 * Use `en` for any other language until you add it there.
 *
 * Keep this file free of `@/` imports: Studio and scripts load it too.
 */
export const languages = [
  { code: "nb", label: "Norsk", intl: "nb-NO", servos: "nb" },
  { code: "en", label: "English", intl: "en-GB", servos: "en" },
] as const satisfies readonly {
  code: string
  label: string
  intl: string
  servos: "en" | "nb"
}[]

export type Locale = (typeof languages)[number]["code"]
export type Language = (typeof languages)[number]

export const locales: Locale[] = languages.map((entry) => entry.code)
export const defaultLocale: Locale = languages[0].code

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as string[]).includes(value)
}

export function languageOf(locale: Locale): Language {
  return languages.find((entry) => entry.code === locale) ?? languages[0]
}

import type { Locale } from "../strings"

const INTL_LOCALES: Record<Locale, string> = { en: "en-GB", nb: "nb-NO" }

export const DATE_PARAM_FORMAT = "yyyy-MM-dd"

function parseDay(day: string) {
  const [year, month, date] = day.slice(0, 10).split("-").map(Number)
  return new Date(year, month - 1, date)
}

export function intlLocale(locale: Locale) {
  return INTL_LOCALES[locale]
}

export function formatDay(
  day: string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" },
) {
  return new Intl.DateTimeFormat(intlLocale(locale), options).format(parseDay(day))
}

export function formatDayRange(
  start: string | undefined,
  end: string | undefined,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" },
) {
  if (!start || !end) return ""
  return new Intl.DateTimeFormat(intlLocale(locale), options).formatRange(
    parseDay(start),
    parseDay(end),
  )
}

export function formatMoment(
  moment: string,
  locale: Locale,
  timeZone: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  },
) {
  return new Intl.DateTimeFormat(intlLocale(locale), { ...options, timeZone }).format(
    new Date(moment),
  )
}

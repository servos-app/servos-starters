import type { Locale } from "../strings"
import type { Money } from "../types"
import { intlLocale } from "./dates"

export function formatAmount(cents: number, currency: string, locale: Locale) {
  const amount = new Intl.NumberFormat(intlLocale(locale), {
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100)

  return `${amount} ${currency}`
}

export type MoneyAmount = Pick<Money, "cents" | "currency">

export function addMoney(money: MoneyAmount, addend: MoneyAmount): MoneyAmount {
  if (addend.currency !== money.currency) {
    throw new Error(`Cannot add ${addend.currency} to ${money.currency}`)
  }

  return { cents: money.cents + addend.cents, currency: money.currency }
}

export function formatMoney(money: MoneyAmount, locale: Locale) {
  return formatAmount(money.cents, money.currency, locale)
}

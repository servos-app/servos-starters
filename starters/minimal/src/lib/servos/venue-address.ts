import type { Locale } from "./strings"
import type { Organization } from "./types"

export function venueAddress(organization: Organization, locale: Locale = "en") {
  const { line_1, line_2, postal_code, city, country_code } = organization.address ?? {}
  const street = [line_1, line_2].filter(Boolean).join(", ")
  const country = country_code
    ? (new Intl.DisplayNames([locale], { type: "region" }).of(country_code.toUpperCase()) ??
      country_code)
    : undefined
  const locality = [[postal_code, city].filter(Boolean).join(" "), country]
    .filter(Boolean)
    .join(", ")
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    [organization.name, street, locality].filter(Boolean).join(", "),
  )}`

  return { street, locality, directionsUrl }
}

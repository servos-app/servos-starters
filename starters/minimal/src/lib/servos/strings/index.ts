import { cartStrings, type CartStrings } from "./cart"
import { detailStrings, type DetailStrings } from "./detail"
import { eventsStrings, type EventStrings } from "./events"
import { experiencesStrings, type ExperienceStrings } from "./experiences"
import { offeringsStrings, type OfferingStrings } from "./offerings"
import { packagesStrings, type PackageStrings } from "./packages"
import { passesStrings, type PassStrings } from "./passes"
import { searchStrings, type SearchStrings } from "./search"
import { stayStrings, type StayStrings } from "./stays"

export type Locale = "en" | "nb"

export interface Strings {
  search: SearchStrings
  stays: StayStrings
  cart: CartStrings
  offerings: OfferingStrings
  detail: DetailStrings
  experiences: ExperienceStrings
  events: EventStrings
  passes: PassStrings
  packages: PackageStrings
}

export type StringOverrides = { [Area in keyof Strings]?: Partial<Strings[Area]> }

export function resolveStrings(locale: Locale, overrides: StringOverrides = {}): Strings {
  return {
    search: { ...searchStrings[locale], ...overrides.search },
    stays: { ...stayStrings[locale], ...overrides.stays },
    cart: { ...cartStrings[locale], ...overrides.cart },
    offerings: { ...offeringsStrings[locale], ...overrides.offerings },
    detail: { ...detailStrings[locale], ...overrides.detail },
    experiences: { ...experiencesStrings[locale], ...overrides.experiences },
    events: { ...eventsStrings[locale], ...overrides.events },
    passes: { ...passesStrings[locale], ...overrides.passes },
    packages: { ...packagesStrings[locale], ...overrides.packages },
  }
}

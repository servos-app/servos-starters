import { cartStrings, type CartStrings } from "@/components/servos/strings/cart"
import { detailStrings, type DetailStrings } from "@/components/servos/strings/detail"
import { eventsStrings, type EventStrings } from "@/components/servos/strings/events"
import { experiencesStrings, type ExperienceStrings } from "@/components/servos/strings/experiences"
import { offeringsStrings, type OfferingStrings } from "@/components/servos/strings/offerings"
import { packagesStrings, type PackageStrings } from "@/components/servos/strings/packages"
import { passesStrings, type PassStrings } from "@/components/servos/strings/passes"
import { searchStrings, type SearchStrings } from "@/components/servos/strings/search"
import { stayStrings, type StayStrings } from "@/components/servos/strings/stays"

export type Language = "en" | "nb"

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

export function resolveStrings(language: Language, overrides: StringOverrides = {}): Strings {
  return {
    search: { ...searchStrings[language], ...overrides.search },
    stays: { ...stayStrings[language], ...overrides.stays },
    cart: { ...cartStrings[language], ...overrides.cart },
    offerings: { ...offeringsStrings[language], ...overrides.offerings },
    detail: { ...detailStrings[language], ...overrides.detail },
    experiences: { ...experiencesStrings[language], ...overrides.experiences },
    events: { ...eventsStrings[language], ...overrides.events },
    passes: { ...passesStrings[language], ...overrides.passes },
    packages: { ...packagesStrings[language], ...overrides.packages },
  }
}

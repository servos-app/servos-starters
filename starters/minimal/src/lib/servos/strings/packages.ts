import type { Locale } from "./index"
import type { PackageQuantityRule } from "../types"

export interface PackageStrings {
  allPackages: string
  dates: string
  addDates: string
  selectDates: string
  chooseCheckIn: string
  chooseCheckOut: (nightsMin: number) => string
  guests: string
  addGuests: string
  guestsHint: string
  guestCount: (count: number) => string
  nights: (count: number) => string
  room: string
  chooseWhereYouStay: string
  whereYouStay: string
  chooseOne: string
  included: string
  alreadyInPrice: string
  extras: string
  addToYourTrip: string
  quantity: Record<PackageQuantityRule, string>
  perStay: string
  upToGuests: (count: number) => string
  from: string
  chooseDates: string
  addToCart: string
  adding: string
  notAvailable: string
  chooseATime: string
  date: string
  addDate: string
  selectDate: string
  dayOfVisit: string
  chooseADate: string
  timeFor: (name: string) => string
  copyOf: (name: string, position: number, count: number) => string
  noTimesLeft: string
  couldNotLoadTimes: string
  couldNotLoad: string
  factDates: string
  factChooseFrom: string
  factPrice: string
  packageIncludes: string
  includedItem: (quantity: string) => string
  optionalItem: (price: string, from: boolean) => string
}

const quantity = (perGuest: string, perNight: string, perGuestNight: string) => ({
  per_stay: "",
  per_guest: perGuest,
  per_night: perNight,
  per_guest_night: perGuestNight,
})

export const packagesStrings: Record<Locale, PackageStrings> = {
  en: {
    allPackages: "All packages",
    dates: "Dates",
    addDates: "Add check-in and check-out",
    selectDates: "Select dates",
    chooseCheckIn: "Choose your check-in date",
    chooseCheckOut: (nightsMin) =>
      nightsMin > 1
        ? `Choose your check-out date. Minimum ${nightsMin} nights from this date.`
        : "Choose your check-out date",
    guests: "Guests",
    addGuests: "Add guests",
    guestsHint: "Choose how many guests come along",
    guestCount: (count) => (count === 1 ? "1 guest" : `${count} guests`),
    nights: (count) => (count === 1 ? "1 night" : `${count} nights`),
    room: "Room",
    chooseWhereYouStay: "Choose where you stay.",
    whereYouStay: "Where you stay.",
    chooseOne: "Choose one.",
    included: "Included",
    alreadyInPrice: "Already in the price.",
    extras: "Extras",
    addToYourTrip: "Add to your trip.",
    quantity: quantity("per guest", "per night", "per guest per night"),
    perStay: "per stay",
    upToGuests: (count) => (count === 1 ? "1 guest" : `Up to ${count} guests`),
    from: "From",
    chooseDates: "Choose dates",
    addToCart: "Add to cart",
    adding: "Adding",
    notAvailable: "Not available",
    chooseATime: "Choose a time",
    date: "Date",
    addDate: "Add a date",
    selectDate: "Select a date",
    dayOfVisit: "The day of your visit",
    chooseADate: "Choose a date",
    timeFor: (name) => `Time for ${name}`,
    copyOf: (name, position, count) => `${name} ${position} of ${count}`,
    noTimesLeft: "No times left on these dates.",
    couldNotLoadTimes: "Could not load available times",
    couldNotLoad: "Could not load the package. Try again.",
    factDates: "Dates",
    factChooseFrom: "Choose from",
    factPrice: "Price",
    packageIncludes: "Package includes",
    includedItem: (quantity) => (quantity ? `Included ${quantity}` : "Included"),
    optionalItem: (price, from) => (from ? `Optional, from ${price}` : `Optional, ${price}`),
  },
  nb: {
    allPackages: "Alle pakker",
    dates: "Datoer",
    addDates: "Legg til innsjekk og utsjekk",
    selectDates: "Velg datoer",
    chooseCheckIn: "Velg innsjekkingsdato",
    chooseCheckOut: (nightsMin) =>
      nightsMin > 1
        ? `Velg utsjekkingsdato. Minst ${nightsMin} netter fra denne datoen.`
        : "Velg utsjekkingsdato",
    guests: "Gjester",
    addGuests: "Legg til gjester",
    guestsHint: "Velg hvor mange gjester som blir med",
    guestCount: (count) => (count === 1 ? "1 gjest" : `${count} gjester`),
    nights: (count) => (count === 1 ? "1 natt" : `${count} netter`),
    room: "Rom",
    chooseWhereYouStay: "Velg hvor dere bor.",
    whereYouStay: "Der dere bor.",
    chooseOne: "Velg én.",
    included: "Inkludert",
    alreadyInPrice: "Allerede med i prisen.",
    extras: "Tillegg",
    addToYourTrip: "Legg til på turen.",
    quantity: quantity("per gjest", "per natt", "per gjest per natt"),
    perStay: "per opphold",
    upToGuests: (count) => (count === 1 ? "1 gjest" : `Plass til ${count} gjester`),
    from: "Fra",
    chooseDates: "Velg datoer",
    addToCart: "Legg i handlekurv",
    adding: "Legger til",
    notAvailable: "Ikke tilgjengelig",
    chooseATime: "Velg et tidspunkt",
    date: "Dato",
    addDate: "Legg til dato",
    selectDate: "Velg dato",
    dayOfVisit: "Dagen for besøket",
    chooseADate: "Velg dato",
    timeFor: (name) => `Tidspunkt for ${name}`,
    copyOf: (name, position, count) => `${name} ${position} av ${count}`,
    noTimesLeft: "Ingen ledige tider på disse datoene.",
    couldNotLoadTimes: "Kunne ikke laste ledige tider",
    couldNotLoad: "Kunne ikke laste pakken. Prøv igjen.",
    factDates: "Datoer",
    factChooseFrom: "Velg mellom",
    factPrice: "Pris",
    packageIncludes: "Pakken inneholder",
    includedItem: (quantity) => (quantity ? `Inkludert ${quantity}` : "Inkludert"),
    optionalItem: (price, from) => (from ? `Valgfritt, fra ${price}` : `Valgfritt, ${price}`),
  },
}

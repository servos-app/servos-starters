import type { Language } from "@/components/servos/strings"

export interface StayStrings {
  nights: (count: number) => string
  averagePerNight: (price: string) => string
  from: string
  perNight: string
  addToCart: string
  adding: string
  addToCartLabel: (name: string) => string
  chooseDates: string
  changeDates: string
  roomInformation: string
  roomInformationLabel: (name: string) => string
  included: (name: string) => string
  guestCapacity: (capacity: number) => string
  freeCancellationUntil: (day: string) => string
  onlyLeft: (count: number) => string
  nothingAvailable: string
  showUnavailable: (count: number) => string
  hideUnavailable: (count: number) => string
  forGuestsOnly: (capacity: number) => string
  minimumNights: (count: number) => string
  maximumNights: (count: number) => string
  notAvailable: string
  couldNotLoad: string
}

export const stayStrings: Record<Language, StayStrings> = {
  en: {
    nights: (count) => (count === 1 ? "1 night" : `${count} nights`),
    averagePerNight: (price) => `Average ${price}/night`,
    from: "From",
    perNight: "per night",
    addToCart: "Add to cart",
    adding: "Adding",
    addToCartLabel: (name) => `Add ${name} to cart`,
    chooseDates: "Choose dates",
    changeDates: "Change dates",
    roomInformation: "Room information",
    roomInformationLabel: (name) => `Room information for ${name}`,
    included: (name) => `${name} included`,
    guestCapacity: (capacity) => (capacity === 1 ? "1 guest" : `Up to ${capacity} guests`),
    freeCancellationUntil: (day) => `Free cancellation until ${day}`,
    onlyLeft: (count) => `Only ${count} left`,
    nothingAvailable: "Nothing is available for these dates.",
    showUnavailable: (count) => `Show unavailable stays (${count})`,
    hideUnavailable: (count) => `Hide unavailable stays (${count})`,
    forGuestsOnly: (capacity) => (capacity === 1 ? "For 1 guest only" : `For up to ${capacity} guests only`),
    minimumNights: (count) => `Minimum ${count} nights`,
    maximumNights: (count) => `Maximum ${count} nights`,
    notAvailable: "Not available for these dates",
    couldNotLoad: "Could not load the rooms. Try again.",
  },
  nb: {
    nights: (count) => (count === 1 ? "1 natt" : `${count} netter`),
    averagePerNight: (price) => `Snitt ${price}/natt`,
    from: "Fra",
    perNight: "per natt",
    addToCart: "Legg i handlekurv",
    adding: "Legger til",
    addToCartLabel: (name) => `Legg ${name} i handlekurven`,
    chooseDates: "Velg datoer",
    changeDates: "Endre datoer",
    roomInformation: "Rominformasjon",
    roomInformationLabel: (name) => `Rominformasjon for ${name}`,
    included: (name) => `${name} inkludert`,
    guestCapacity: (capacity) => (capacity === 1 ? "1 gjest" : `Opptil ${capacity} gjester`),
    freeCancellationUntil: (day) => `Gratis avbestilling til ${day}`,
    onlyLeft: (count) => `Bare ${count} igjen`,
    nothingAvailable: "Ingenting er ledig for disse datoene.",
    showUnavailable: (count) => `Vis utilgjengelige opphold (${count})`,
    hideUnavailable: (count) => `Skjul utilgjengelige opphold (${count})`,
    forGuestsOnly: (capacity) => (capacity === 1 ? "Kun for 1 gjest" : `Kun for opptil ${capacity} gjester`),
    minimumNights: (count) => `Minimum ${count} netter`,
    maximumNights: (count) => `Maksimum ${count} netter`,
    notAvailable: "Ikke ledig for disse datoene",
    couldNotLoad: "Kunne ikke laste rommene. Prøv igjen.",
  },
}

import type { Language } from "@/components/servos/strings"

export interface OfferingStrings {
  overview: string
  stay: string
  experiences: string
  events: string
  passes: string
  packages: string
  sectionsLabel: string
  bookAt: (name: string) => string
  nothingToBook: (name: string) => string
  couldNotLoad: string
  viewAll: string
  viewAllLabel: (title: string) => string
  checkAvailability: string
  from: string
  perNight: string
  perPerson: string
  perUse: (price: string) => string
  included: (name: string) => string
  duration: (minutes: number) => string
  noExperiences: string
  noEvents: string
  noPasses: string
  noPackages: string
  gettingHere: string
  directionsTo: (name: string) => string
}

function duration(minutes: number, hourUnit: string, minuteUnit: string) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} ${minuteUnit}`
  return rest === 0 ? `${hours} ${hourUnit}` : `${hours} ${hourUnit} ${rest} ${minuteUnit}`
}

export const offeringsStrings: Record<Language, OfferingStrings> = {
  en: {
    overview: "Overview",
    stay: "Stay",
    experiences: "Experiences",
    events: "Events",
    passes: "Passes",
    packages: "Packages",
    sectionsLabel: "Booking sections",
    bookAt: (name) => `Book at ${name}`,
    nothingToBook: (name) => `${name} has nothing to book online right now.`,
    couldNotLoad: "Could not load this page. Try again.",
    viewAll: "View all",
    viewAllLabel: (title) => `View all: ${title}`,
    checkAvailability: "Check availability",
    from: "From",
    perNight: "per night",
    perPerson: "per person",
    perUse: (price) => `· ${price} per use`,
    included: (name) => `${name} included`,
    duration: (minutes) => duration(minutes, "h", "min"),
    noExperiences: "No experiences to book right now.",
    noEvents: "No upcoming events right now.",
    noPasses: "No passes for sale right now.",
    noPackages: "No packages for sale right now.",
    gettingHere: "Getting here",
    directionsTo: (name) => `Directions to ${name}`,
  },
  nb: {
    overview: "Oversikt",
    stay: "Overnatting",
    experiences: "Opplevelser",
    events: "Arrangementer",
    passes: "Klippekort",
    packages: "Pakker",
    sectionsLabel: "Bookingseksjoner",
    bookAt: (name) => `Book hos ${name}`,
    nothingToBook: (name) => `${name} har ingenting å booke på nett akkurat nå.`,
    couldNotLoad: "Kunne ikke laste siden. Prøv igjen.",
    viewAll: "Se alle",
    viewAllLabel: (title) => `Se alle: ${title}`,
    checkAvailability: "Sjekk tilgjengelighet",
    from: "Fra",
    perNight: "per natt",
    perPerson: "per person",
    perUse: (price) => `· ${price} per bruk`,
    included: (name) => `${name} inkludert`,
    duration: (minutes) => duration(minutes, "t", "min"),
    noExperiences: "Ingen opplevelser å booke akkurat nå.",
    noEvents: "Ingen kommende arrangementer akkurat nå.",
    noPasses: "Ingen klippekort til salgs akkurat nå.",
    noPackages: "Ingen pakker til salgs akkurat nå.",
    gettingHere: "Slik finner du oss",
    directionsTo: (name) => `Veibeskrivelse til ${name}`,
  },
}

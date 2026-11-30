import type { Language } from "@/components/servos/strings"

export interface DetailStrings {
  howItWorks: string
  cancellation: string
  showAllPhotos: (count: number) => string
  openPhoto: (index: number, total: number) => string
  photosOf: (name: string) => string
  galleryHint: string
  closePhotos: string
  previousPhoto: string
  nextPhoto: string
  showPhoto: (index: number) => string
  photoAlt: (name: string, index: number, total: number) => string
  goodToKnow: string
  checkInAndOut: string
  checkInOutTimes: (checkIn: string, checkOut: string) => string
  timesDiffer: string
  timesJoiner: string
  contact: string
  allStays: string
  guests: string
  checkInFrom: string
  checkOutBy: string
  couldNotLoad: string
  whileYouAreHere: string
}

export const detailStrings: Record<Language, DetailStrings> = {
  en: {
    howItWorks: "How it works",
    cancellation: "Cancellation",
    showAllPhotos: (count) => `Show all ${count} photos`,
    openPhoto: (index, total) => `Open photo ${index} of ${total}`,
    photosOf: (name) => `Photos of ${name}`,
    galleryHint: "Use the arrow keys or swipe to see the next photo.",
    closePhotos: "Close photos",
    previousPhoto: "Previous photo",
    nextPhoto: "Next photo",
    showPhoto: (index) => `Show photo ${index}`,
    photoAlt: (name, index, total) => `${name}, ${index} of ${total}`,
    goodToKnow: "Good to know",
    checkInAndOut: "Check-in and check-out",
    checkInOutTimes: (checkIn, checkOut) => `Check-in from ${checkIn}. Check-out by ${checkOut}.`,
    timesDiffer: "The times differ by room. Each room page shows its own.",
    timesJoiner: " or ",
    contact: "Contact",
    allStays: "All stays",
    guests: "Guests",
    checkInFrom: "Check-in from",
    checkOutBy: "Check-out by",
    couldNotLoad: "Could not load this page. Try again.",
    whileYouAreHere: "While you are here",
  },
  nb: {
    howItWorks: "Slik fungerer det",
    cancellation: "Avbestilling",
    showAllPhotos: (count) => `Vis alle ${count} bilder`,
    openPhoto: (index, total) => `Åpne bilde ${index} av ${total}`,
    photosOf: (name) => `Bilder av ${name}`,
    galleryHint: "Bruk piltastene eller sveip for å se neste bilde.",
    closePhotos: "Lukk bilder",
    previousPhoto: "Forrige bilde",
    nextPhoto: "Neste bilde",
    showPhoto: (index) => `Vis bilde ${index}`,
    photoAlt: (name, index, total) => `${name}, ${index} av ${total}`,
    goodToKnow: "Godt å vite",
    checkInAndOut: "Innsjekk og utsjekk",
    checkInOutTimes: (checkIn, checkOut) => `Innsjekk fra ${checkIn}. Utsjekk innen ${checkOut}.`,
    timesDiffer: "Tidene varierer mellom rommene. Hver romside viser sine egne.",
    timesJoiner: " eller ",
    contact: "Kontakt",
    allStays: "Alle opphold",
    guests: "Gjester",
    checkInFrom: "Innsjekk fra",
    checkOutBy: "Utsjekk innen",
    couldNotLoad: "Kunne ikke laste denne siden. Prøv igjen.",
    whileYouAreHere: "Mens du er her",
  },
}

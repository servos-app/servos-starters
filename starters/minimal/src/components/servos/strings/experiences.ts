import type { Language } from "@/components/servos/strings"

export interface ExperienceStrings {
  allExperiences: string
  notBookableOnline: string
  option: string
  chooseOption: string
  staff: string
  anyAvailable: string
  date: string
  chooseDate: string
  time: string
  chooseTime: string
  chooseDateFirst: string
  noTimesLeft: string
  placesLeft: (count: number) => string
  guests: string
  addGuests: string
  guestCount: (count: number) => string
  perPerson: string
  perBooking: string
  from: (price: string) => string
  at: (day: string, time: string) => string
  duration: (minutes: number) => string
  addToCart: string
  adding: string
  couldNotLoadTimes: string
  couldNotLoad: string
  factOptions: string
  optionsToChooseFrom: (count: number) => string
  factDuration: string
  factSession: string
  sharedUpTo: (capacity: number) => string
  privateSession: string
  stayTheNight: string
}

function durationLabel(minutes: number, hourUnit: string) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  return rest === 0 ? `${hours} ${hourUnit}` : `${hours} ${hourUnit} ${rest} min`
}

export const experiencesStrings: Record<Language, ExperienceStrings> = {
  en: {
    allExperiences: "All experiences",
    notBookableOnline: "This experience cannot be booked online right now.",
    option: "Option",
    chooseOption: "Choose an option",
    staff: "Staff",
    anyAvailable: "Any available",
    date: "Date",
    chooseDate: "Choose a date",
    time: "Time",
    chooseTime: "Choose a time",
    chooseDateFirst: "Choose a date first",
    noTimesLeft: "No times left on this date.",
    placesLeft: (count) => `${count} left`,
    guests: "Guests",
    addGuests: "Add guests",
    guestCount: (count) => (count === 1 ? "1 guest" : `${count} guests`),
    perPerson: "per person",
    perBooking: "per booking",
    from: (price) => `From ${price}`,
    at: (day, time) => `${day} at ${time}`,
    duration: (minutes) => durationLabel(minutes, "h"),
    addToCart: "Add to cart",
    adding: "Adding",
    couldNotLoadTimes: "Could not load available times",
    couldNotLoad: "Could not load this experience. Try again.",
    factOptions: "Options",
    optionsToChooseFrom: (count) => `${count} to choose from`,
    factDuration: "Duration",
    factSession: "Session",
    sharedUpTo: (capacity) => `Shared, up to ${capacity}`,
    privateSession: "Private",
    stayTheNight: "Stay the night",
  },
  nb: {
    allExperiences: "Alle opplevelser",
    notBookableOnline: "Denne opplevelsen kan ikke bestilles på nett akkurat nå.",
    option: "Alternativ",
    chooseOption: "Velg et alternativ",
    staff: "Personale",
    anyAvailable: "Første ledige",
    date: "Dato",
    chooseDate: "Velg dato",
    time: "Tid",
    chooseTime: "Velg tid",
    chooseDateFirst: "Velg dato først",
    noTimesLeft: "Ingen ledige tider denne datoen.",
    placesLeft: (count) => `${count} igjen`,
    guests: "Gjester",
    addGuests: "Legg til gjester",
    guestCount: (count) => (count === 1 ? "1 gjest" : `${count} gjester`),
    perPerson: "per person",
    perBooking: "per bestilling",
    from: (price) => `Fra ${price}`,
    at: (day, time) => `${day} kl. ${time}`,
    duration: (minutes) => durationLabel(minutes, "t"),
    addToCart: "Legg i handlekurv",
    adding: "Legger til",
    couldNotLoadTimes: "Kunne ikke laste ledige tider",
    couldNotLoad: "Kunne ikke laste opplevelsen. Prøv igjen.",
    factOptions: "Alternativer",
    optionsToChooseFrom: (count) => `${count} å velge mellom`,
    factDuration: "Varighet",
    factSession: "Økt",
    sharedUpTo: (capacity) => `Delt, opptil ${capacity}`,
    privateSession: "Privat",
    stayTheNight: "Overnatt hos oss",
  },
}

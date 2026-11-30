import type { Language } from "@/components/servos/strings"

export interface SearchStrings {
  addDates: string
  showStays: string
  yourStay: string
  yourStayDescription: string
  dates: string
  datesPlaceholder: string
  selectDates: string
  chooseCheckIn: string
  chooseCheckOut: string
  chooseCheckOutMinimum: (nights: number) => string
  guests: string
  guestsPlaceholder: string
  guestsDescription: string
  adults: string
  adultsHint: (adultAge: number) => string
  children: string
  childrenHint: (fromAge: number, toAge: number) => string
  infants: string
  infantsHint: (maxAge: number) => string
  nights: (count: number) => string
  adultCount: (count: number) => string
  childCount: (count: number) => string
  infantCount: (count: number) => string
  fewer: (subject: string) => string
  more: (subject: string) => string
  close: string
  continue: string
}

export const searchStrings: Record<Language, SearchStrings> = {
  en: {
    addDates: "Add dates",
    showStays: "Show stays",
    yourStay: "Your stay",
    yourStayDescription: "Choose your dates and guests",
    dates: "Dates",
    datesPlaceholder: "Add check-in and check-out",
    selectDates: "Select dates",
    chooseCheckIn: "Choose your check-in date",
    chooseCheckOut: "Choose your check-out date",
    chooseCheckOutMinimum: (nights) =>
      `Choose your check-out date. Minimum ${nights} ${nights === 1 ? "night" : "nights"} from this date.`,
    guests: "Guests",
    guestsPlaceholder: "Add guests",
    guestsDescription: "Choose how many guests stay",
    adults: "Adults",
    adultsHint: (adultAge) => `Ages ${adultAge} or above`,
    children: "Children",
    childrenHint: (fromAge, toAge) => `Ages ${fromAge} – ${toAge}`,
    infants: "Infants",
    infantsHint: (maxAge) => `Ages ${maxAge} or under`,
    nights: (count) => `${count} ${count === 1 ? "night" : "nights"}`,
    adultCount: (count) => `${count} ${count === 1 ? "adult" : "adults"}`,
    childCount: (count) => `${count} ${count === 1 ? "child" : "children"}`,
    infantCount: (count) => `${count} ${count === 1 ? "infant" : "infants"}`,
    fewer: (subject) => `Fewer ${subject}`,
    more: (subject) => `More ${subject}`,
    close: "Close",
    continue: "Continue",
  },
  nb: {
    addDates: "Velg datoer",
    showStays: "Vis opphold",
    yourStay: "Ditt opphold",
    yourStayDescription: "Velg datoer og gjester",
    dates: "Datoer",
    datesPlaceholder: "Velg innsjekk og utsjekk",
    selectDates: "Velg datoer",
    chooseCheckIn: "Velg innsjekksdato",
    chooseCheckOut: "Velg utsjekksdato",
    chooseCheckOutMinimum: (nights) =>
      `Velg utsjekksdato. Minimum ${nights} ${nights === 1 ? "natt" : "netter"} fra denne datoen.`,
    guests: "Gjester",
    guestsPlaceholder: "Legg til gjester",
    guestsDescription: "Velg hvor mange gjester som skal bo",
    adults: "Voksne",
    adultsHint: (adultAge) => `${adultAge} år eller eldre`,
    children: "Barn",
    childrenHint: (fromAge, toAge) => `${fromAge} – ${toAge} år`,
    infants: "Spedbarn",
    infantsHint: (maxAge) => `${maxAge} år eller yngre`,
    nights: (count) => `${count} ${count === 1 ? "natt" : "netter"}`,
    adultCount: (count) => `${count} ${count === 1 ? "voksen" : "voksne"}`,
    childCount: (count) => `${count} barn`,
    infantCount: (count) => `${count} spedbarn`,
    fewer: (subject) => `Færre ${subject}`,
    more: (subject) => `Flere ${subject}`,
    close: "Lukk",
    continue: "Fortsett",
  },
}

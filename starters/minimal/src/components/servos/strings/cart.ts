import type { Language } from "@/components/servos/strings"

export interface CartStrings {
  title: string
  buttonLabel: string
  openLabel: (count: number) => string
  itemCount: (count: number) => string
  empty: string
  keepBrowsing: string
  close: string
  heldForYou: string
  days: (count: number) => string
  hours: (count: number) => string
  minutesShort: (count: number) => string
  nights: (count: number) => string
  adults: (count: number) => string
  children: (count: number) => string
  guests: (count: number) => string
  remove: string
  removeLabel: (title: string) => string
  removeFailed: string
  subtotal: string
  discount: string
  total: string
  includesTax: (amount: string) => string
  checkout: string
  checkoutNote: string
  addToYourStay: string
  addToYourVisit: string
  stayTheNight: string
  from: (price: string) => string
  perPerson: string
  perBooking: string
  duration: (minutes: number) => string
  backToCart: string
  seeFullDetails: string
  addTotal: (total: string) => string
  adding: string
  chooseTime: string
  chooseTickets: string
  option: string
  day: string
  time: string
  tickets: string
  guestsLabel: string
  guestsSubject: string
  ticketsSubject: (name: string) => string
  noTimesLeft: string
  noTickets: string
  soldOut: string
  left: (count: number) => string
  couldNotLoadTimes: string
}

function duration(minutes: number, hour: string) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  return rest === 0 ? `${hours} ${hour}` : `${hours} ${hour} ${rest} min`
}

function counted(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

export const cartStrings: Record<Language, CartStrings> = {
  en: {
    title: "Cart",
    buttonLabel: "Cart",
    openLabel: (count) => (count > 0 ? `Shopping cart with ${counted(count, "item", "items")}` : "Shopping cart"),
    itemCount: (count) => counted(count, "item", "items"),
    empty: "Your cart is empty",
    keepBrowsing: "Keep browsing",
    close: "Close",
    heldForYou: "Held for you",
    days: (count) => counted(count, "day", "days"),
    hours: (count) => counted(count, "hour", "hours"),
    minutesShort: (count) => `${count} min`,
    nights: (count) => counted(count, "night", "nights"),
    adults: (count) => counted(count, "adult", "adults"),
    children: (count) => counted(count, "child", "children"),
    guests: (count) => counted(count, "guest", "guests"),
    remove: "Remove",
    removeLabel: (title) => `Remove ${title} from cart`,
    removeFailed: "Could not remove the item",
    subtotal: "Subtotal",
    discount: "Discount",
    total: "Total",
    includesTax: (amount) => `Includes ${amount} VAT`,
    checkout: "Go to checkout",
    checkoutNote: "You pay on the next step. Nothing is charged yet.",
    addToYourStay: "Add to your stay",
    addToYourVisit: "Add to your visit",
    stayTheNight: "Stay the night",
    from: (price) => `From ${price}`,
    perPerson: "per person",
    perBooking: "per booking",
    duration: (minutes) => duration(minutes, "h"),
    backToCart: "Cart",
    seeFullDetails: "See full details",
    addTotal: (total) => `Add · ${total}`,
    adding: "Adding",
    chooseTime: "Choose a time",
    chooseTickets: "Choose tickets",
    option: "Option",
    day: "Day",
    time: "Time",
    tickets: "Tickets",
    guestsLabel: "Guests",
    guestsSubject: "guests",
    ticketsSubject: (name) => `${name} tickets`,
    noTimesLeft: "No times left on these days.",
    noTickets: "No tickets are for sale for this event right now.",
    soldOut: "Sold out",
    left: (count) => `${count} left`,
    couldNotLoadTimes: "Could not load available times",
  },
  nb: {
    title: "Handlekurv",
    buttonLabel: "Handlekurv",
    openLabel: (count) => (count > 0 ? `Handlekurv med ${counted(count, "vare", "varer")}` : "Handlekurv"),
    itemCount: (count) => counted(count, "vare", "varer"),
    empty: "Handlekurven er tom",
    keepBrowsing: "Se videre",
    close: "Lukk",
    heldForYou: "Holdes av til deg",
    days: (count) => counted(count, "dag", "dager"),
    hours: (count) => counted(count, "time", "timer"),
    minutesShort: (count) => `${count} min`,
    nights: (count) => counted(count, "natt", "netter"),
    adults: (count) => counted(count, "voksen", "voksne"),
    children: (count) => counted(count, "barn", "barn"),
    guests: (count) => counted(count, "gjest", "gjester"),
    remove: "Fjern",
    removeLabel: (title) => `Fjern ${title} fra handlekurven`,
    removeFailed: "Kunne ikke fjerne varen",
    subtotal: "Delsum",
    discount: "Rabatt",
    total: "Totalt",
    includesTax: (amount) => `Inkluderer ${amount} mva.`,
    checkout: "Gå til betaling",
    checkoutNote: "Du betaler på neste steg. Ingenting belastes ennå.",
    addToYourStay: "Legg til oppholdet",
    addToYourVisit: "Legg til besøket",
    stayTheNight: "Bli over natten",
    from: (price) => `Fra ${price}`,
    perPerson: "per person",
    perBooking: "per bestilling",
    duration: (minutes) => duration(minutes, "t"),
    backToCart: "Handlekurv",
    seeFullDetails: "Se alle detaljer",
    addTotal: (total) => `Legg til · ${total}`,
    adding: "Legger til",
    chooseTime: "Velg et tidspunkt",
    chooseTickets: "Velg billetter",
    option: "Alternativ",
    day: "Dag",
    time: "Tid",
    tickets: "Billetter",
    guestsLabel: "Gjester",
    guestsSubject: "gjester",
    ticketsSubject: (name) => `${name}-billetter`,
    noTimesLeft: "Ingen ledige tider disse dagene.",
    noTickets: "Ingen billetter er til salgs for dette arrangementet nå.",
    soldOut: "Utsolgt",
    left: (count) => `${count} igjen`,
    couldNotLoadTimes: "Kunne ikke laste ledige tider",
  },
}

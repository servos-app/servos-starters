import type { Language } from "@/components/servos/strings"

export interface EventStrings {
  allEvents: string
  starts: string
  ends: string
  stayTheNight: string
  noTickets: string
  noTicketsShort: string
  soldOut: string
  perTicket: string
  from: (price: string) => string
  ticketsSubject: (name: string) => string
  chooseTickets: string
  adding: string
  addTickets: (count: number) => string
  getTickets: string
  seeTickets: string
  notFound: string
  couldNotLoad: string
}

export const eventsStrings: Record<Language, EventStrings> = {
  en: {
    allEvents: "All events",
    starts: "Starts",
    ends: "Ends",
    stayTheNight: "Stay the night",
    noTickets: "No tickets are for sale for this event right now.",
    noTicketsShort: "No tickets for sale right now",
    soldOut: "Sold out",
    perTicket: "per ticket",
    from: (price) => `From ${price}`,
    ticketsSubject: (name) => `${name} tickets`,
    chooseTickets: "Choose tickets",
    adding: "Adding",
    addTickets: (count) => (count === 1 ? "Add 1 ticket to cart" : `Add ${count} tickets to cart`),
    getTickets: "Get tickets",
    seeTickets: "See tickets",
    notFound: "This event is not available.",
    couldNotLoad: "Could not load the event. Try again.",
  },
  nb: {
    allEvents: "Alle arrangementer",
    starts: "Starter",
    ends: "Slutter",
    stayTheNight: "Bli over natten",
    noTickets: "Det selges ingen billetter til dette arrangementet akkurat nå.",
    noTicketsShort: "Ingen billetter til salgs akkurat nå",
    soldOut: "Utsolgt",
    perTicket: "per billett",
    from: (price) => `Fra ${price}`,
    ticketsSubject: (name) => `${name}-billetter`,
    chooseTickets: "Velg billetter",
    adding: "Legger til",
    addTickets: (count) => (count === 1 ? "Legg 1 billett i handlekurven" : `Legg ${count} billetter i handlekurven`),
    getTickets: "Kjøp billetter",
    seeTickets: "Se billetter",
    notFound: "Dette arrangementet er ikke tilgjengelig.",
    couldNotLoad: "Kunne ikke laste arrangementet. Prøv igjen.",
  },
}

import type { Language } from "@/components/servos/strings"

export interface PassStrings {
  allPasses: string
  uses: (count: number) => string
  usesLabel: string
  validity: string
  pricePerUse: string
  perUse: (price: string) => string
  useItFor: string
  howItWorks: string[]
  passesSubject: string
  addToCart: string
  adding: string
  notFound: string
  couldNotLoad: string
}

export const passesStrings: Record<Language, PassStrings> = {
  en: {
    allPasses: "All passes",
    uses: (count) => (count === 1 ? "1 use" : `${count} uses`),
    usesLabel: "Uses",
    validity: "Validity",
    pricePerUse: "Price per use",
    perUse: (price) => `${price} per use`,
    useItFor: "Use it for",
    howItWorks: [
      "You get a code by email when you have paid.",
      "Book an experience that the pass covers.",
      "Enter the code at checkout. One use is taken from the pass.",
    ],
    passesSubject: "passes",
    addToCart: "Add to cart",
    adding: "Adding",
    notFound: "This pass is not available.",
    couldNotLoad: "Could not load the pass. Try again.",
  },
  nb: {
    allPasses: "Alle klippekort",
    uses: (count) => (count === 1 ? "1 klipp" : `${count} klipp`),
    usesLabel: "Klipp",
    validity: "Gyldighet",
    pricePerUse: "Pris per klipp",
    perUse: (price) => `${price} per klipp`,
    useItFor: "Bruk det til",
    howItWorks: [
      "Du får en kode på e-post når du har betalt.",
      "Bestill en opplevelse som klippekortet dekker.",
      "Skriv inn koden i kassen. Ett klipp trekkes fra kortet.",
    ],
    passesSubject: "klippekort",
    addToCart: "Legg i handlekurv",
    adding: "Legger til",
    notFound: "Dette klippekortet er ikke tilgjengelig.",
    couldNotLoad: "Kunne ikke laste klippekortet. Prøv igjen.",
  },
}

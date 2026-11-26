/**
 * Site interface text that does not come from Sanity: buttons, labels, error pages.
 * This file sets the shape. Every other language file must match it, or typecheck fails.
 */
export const en = {
  skipToContent: "Skip to content",
  nav: {
    home: "Front page",
    book: "Book now",
    menu: "Menu",
    closeMenu: "Close menu",
    language: "Language",
  },
  footer: {
    contact: "Contact",
    more: "More",
    language: "Language",
    social: "Social media",
    rights: "All rights reserved",
  },
  offerings: {
    seeAll: "Show more",
    previous: "Previous",
    next: "Next",
  },
  search: {
    submit: "Check availability",
  },
  booking: {
    details: "Details",
    book: "Book",
    bookText: "Choose your dates and guests. The price updates as you go.",
    otherStays: "Other rooms",
    gettingHere: "Getting here",
    includes: "Included",
    useItFor: "Use it for",
  },
  notFound: {
    title: "Page not found",
    body: "The page does not exist, or it has moved.",
    home: "Go to the front page",
  },
  error: {
    title: "Something went wrong",
    body: "The page could not load. Try again in a moment.",
    retry: "Try again",
  },
}

export type Messages = typeof en

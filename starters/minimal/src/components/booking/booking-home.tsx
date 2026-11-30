import { useAccommodations, useEvents, useOrganization, usePackages, usePasses, useServices } from "@servos/react"
import { useLoaderData } from "@tanstack/react-router"

import { useBooking } from "@/components/servos/booking-provider"
import { bookingSections } from "@/config/booking"
import { useMessages } from "@/i18n/use-locale"
import { OfferingRow } from "@/modules/offerings/component"
import { StaySearchForm } from "@/modules/stay-search/component"

import { BookingNav } from "./booking-nav"

/** `/book`: the title, the stay search, then one row per section that has something to book. */
export function BookingHome() {
  const { strings } = useBooking()
  const messages = useMessages()
  const { organization } = useOrganization()
  // The site's own name from Sanity first; the SERVOS organization name is the fallback.
  const name = useLoaderData({ from: "/$locale" }).layout?.settings?.siteName || organization?.name
  const shown = {
    stays: Boolean(useAccommodations().accommodations?.length),
    packages: Boolean(usePackages().packages?.length),
    experiences: Boolean(useServices().services?.length),
    events: Boolean(useEvents().events?.length),
    passes: Boolean(usePasses().passes?.length),
  }
  const titles = {
    stays: strings.offerings.stay,
    packages: strings.offerings.packages,
    experiences: strings.offerings.experiences,
    events: strings.offerings.events,
    passes: strings.offerings.passes,
  }

  return (
    <div className="page-end">
      <header className="container pt-10 md:pt-14">
        <BookingNav current="home" />
        <h1 className="mt-10 max-w-[14ch] text-display text-balance md:mt-16">
          {name ? strings.offerings.bookAt(name) : messages.nav.book}
        </h1>
      </header>

      {shown.stays && (
        <section className="mt-14 tone-band py-12 md:mt-20 md:py-16">
          <div className="container">
            <StaySearchForm />
          </div>
        </section>
      )}

      <div className="mt-20 flex flex-col gap-20 md:mt-28 md:gap-28">
        {bookingSections
          .filter((section) => shown[section])
          .map((section) => (
            <OfferingRow key={section} heading={titles[section]} section={section} selection={{ pick: [], limit: 8 }} />
          ))}
      </div>
    </div>
  )
}

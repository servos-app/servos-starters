import {
  formatMoment,
  priceRange,
  ticketPrices,
  useAccommodations,
  useEvent,
  useEvents,
  useServos,
} from "@servos/react"

import { useBooking } from "@/components/servos/booking-provider"
import { PriceLine } from "@/components/servos/price-line"
import { TicketSelection } from "@/components/servos/ticket-selection"
import { Button } from "@/components/ui/button"
import { Price } from "@/components/ui/price"
import { useMessages } from "@/i18n/use-locale"
import { Modules } from "@/modules/render"

import { OfferingDetail } from "./offering-detail"
import { OfferingIndex } from "./offering-index"
import { photosFrom } from "./photo"
import {
  amenityRows,
  DetailError,
  DetailSkeleton,
  faqFrom,
  useGettingHere,
  useStayTiles,
  type OfferingContent,
} from "./shared"

export function EventsIndex() {
  const { locale, timeZone } = useServos()
  const { strings, routes } = useBooking()
  const messages = useMessages()
  const { events, isLoading, error } = useEvents()

  return (
    <OfferingIndex
      section="events"
      title={strings.offerings.events}
      status={isLoading ? "loading" : error ? "failed" : "ready"}
      message={error ? strings.offerings.couldNotLoad : events?.length === 0 ? strings.offerings.noEvents : undefined}
      detailsLabel={messages.booking.details}
      entries={(events ?? []).map((event) => {
        const prices = priceRange(event.ticket_variants)
        return {
          id: event.public_id,
          href: routes.event(event.public_id),
          name: event.name,
          label: formatMoment(event.dtstart, locale, timeZone),
          text: event.short_description,
          photo: photosFrom(event.medias)[0],
          aside: prices && <PriceLine amount={prices.min} from={prices.from} />,
        }
      })}
    />
  )
}

export function EventDetail({ id, content }: { id: string; content?: OfferingContent | null }) {
  const { locale, timeZone } = useServos()
  const { strings, routes } = useBooking()
  const messages = useMessages()
  const { event, error } = useEvent(id)
  const stays = useStayTiles(useAccommodations().accommodations)
  const gettingHere = useGettingHere()

  if (error) return <DetailError message={strings.events.couldNotLoad} />
  if (!event) return <DetailSkeleton />

  const startsAt = formatMoment(event.dtstart, locale, timeZone)
  const prices = ticketPrices(event.ticket_variants)

  return (
    <OfferingDetail
      title={event.name}
      intro={content?.intro || event.short_description || startsAt}
      photos={photosFrom(event.medias, content?.photos)}
      rows={[
        ...amenityRows(content),
        { key: "starts", label: strings.events.starts, text: startsAt },
        { key: "ends", label: strings.events.ends, text: formatMoment(event.dtend, locale, timeZone) },
      ]}
      description={event.description}
      quote={content?.quote}
      bookLabel={prices.length > 0 ? strings.events.getTickets : strings.events.seeTickets}
      booking={{
        title: messages.booking.book,
        panel: <TicketSelection key={event.public_id} ticketVariants={event.ticket_variants} />,
      }}
      faqTitle={strings.detail.goodToKnow}
      faq={faqFrom(content, [gettingHere])}
      modules={content?.modules?.length ? <Modules modules={content.modules} embedded /> : undefined}
      related={{
        title: strings.events.stayTheNight,
        href: routes.stays(),
        linkLabel: messages.offerings.seeAll,
        tiles: stays,
        wide: true,
      }}
      renderStickyBar={(scrollToBooking) => (
        <>
          {prices.length > 0 ? (
            <Price
              layout="stacked"
              amount={prices.length > 1 ? strings.events.from(prices[0].formatted) : prices[0].formatted}
              unit={strings.events.perTicket}
            />
          ) : (
            <p className="min-w-0 text-small text-muted-foreground">{strings.events.noTicketsShort}</p>
          )}
          <Button variant={prices.length > 0 ? "default" : "outline"} onClick={scrollToBooking}>
            {prices.length > 0 ? strings.events.getTickets : strings.events.seeTickets}
          </Button>
        </>
      )}
    />
  )
}

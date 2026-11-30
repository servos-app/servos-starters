import { useAccommodations, type StaySearchParams } from "@servos/react"
import { ChevronDown } from "lucide-react"
import { useState } from "react"

import { useBooking } from "@/components/servos/booking-provider"
import { StayBookingPanel } from "@/components/servos/stay-booking"
import { stayUnavailableText } from "@/components/servos/stay-labels"
import { StayOffer } from "@/components/servos/stay-offer"
import { StaySearchBar } from "@/components/servos/stay-search-bar"
import { useStayBooking } from "@/components/servos/use-stay-booking"
import { useStayList } from "@/components/servos/use-stay-list"
import { Button } from "@/components/ui/button"
import { Price } from "@/components/ui/price"
import { useMessages } from "@/i18n/use-locale"
import { cn } from "@/lib/utils"
import { Modules } from "@/modules/render"

import { OfferingDetail } from "./offering-detail"
import { OfferingIndex } from "./offering-index"
import { photosFrom } from "./photo"
import {
  amenityRows,
  DetailError,
  DetailSkeleton,
  faqFrom,
  uniqueRows,
  useGettingHere,
  useStayTiles,
  type OfferingContent,
} from "./shared"

/** All rooms with the date and guest search. With dates, each row shows its price and an add button. */
export function StaysIndex({ initialSearch }: { initialSearch?: Partial<StaySearchParams> }) {
  const { strings, routes } = useBooking()
  const list = useStayList({ initialSearch })
  const [datesOpen, setDatesOpen] = useState(false)
  const [showsUnavailable, setShowsUnavailable] = useState(false)
  const listed = showsUnavailable ? [...list.offered, ...list.unavailable] : list.offered
  const nothing = !list.isLoading && !list.isSearching && !list.error && list.offered.length === 0

  return (
    <OfferingIndex
      section="stays"
      title={strings.offerings.stay}
      toolbar={
        <StaySearchBar
          value={list.params}
          maxGuests={list.maxGuests}
          datesOpen={datesOpen}
          onDatesOpenChange={setDatesOpen}
          onSearch={list.search}
        />
      }
      status={list.isLoading ? "loading" : list.error ? "failed" : "ready"}
      message={list.error ?? (nothing ? strings.stays.nothingAvailable : undefined)}
      detailsLabel={strings.stays.roomInformation}
      entries={listed.map(({ accommodation, offerState }) => ({
        id: accommodation.public_id,
        href: routes.stay(accommodation.public_id, list.params),
        name: accommodation.name,
        label: strings.stays.guestCapacity(accommodation.capacity),
        text: accommodation.short_description,
        photo: photosFrom(accommodation.medias)[0],
        aside: (
          <StayOffer
            accommodation={accommodation}
            offerState={offerState}
            isSearching={list.isSearching}
            isAdding={list.addingId === accommodation.public_id}
            onAdd={() => void list.addStay(accommodation)}
            onChooseDates={() => setDatesOpen(true)}
          />
        ),
      }))}
      after={
        list.unavailable.length > 0 &&
        !list.isSearching && (
          <Button
            variant="ghost"
            onClick={() => setShowsUnavailable(!showsUnavailable)}
            aria-expanded={showsUnavailable}
          >
            {showsUnavailable
              ? strings.stays.hideUnavailable(list.unavailable.length)
              : strings.stays.showUnavailable(list.unavailable.length)}
            <ChevronDown
              className={cn(
                "transition-transform duration-200 ease-out motion-reduce:transition-none",
                showsUnavailable && "rotate-180",
              )}
            />
          </Button>
        )
      }
    />
  )
}

/** One room: photos, facts, the booking panel and the other rooms. */
export function StayDetail({
  id,
  initialSearch,
  content,
}: {
  id: string
  initialSearch?: Partial<StaySearchParams>
  content?: OfferingContent | null
}) {
  const { strings, routes } = useBooking()
  const messages = useMessages()
  const booking = useStayBooking({ accommodationId: id, initialSearch, openCartOnAdd: true })
  const others = useStayTiles(useAccommodations().accommodations, id)
  const gettingHere = useGettingHere()
  const { accommodation, offerState, isSearching, isAdding, addStay, setDatesOpen } = booking

  if (booking.loadError) return <DetailError message={strings.detail.couldNotLoad} />
  if (!accommodation) return <DetailSkeleton />

  return (
    <OfferingDetail
      title={accommodation.name}
      intro={content?.intro || accommodation.short_description}
      photos={photosFrom(accommodation.medias, content?.photos)}
      rows={uniqueRows([
        ...amenityRows(content),
        ...accommodation.included_addon_names.map((name) => ({
          key: `included-${name}`,
          text: strings.stays.included(name),
        })),
        { key: "guests", label: strings.detail.guests, text: strings.stays.guestCapacity(accommodation.capacity) },
        { key: "check-in", label: strings.detail.checkInFrom, text: accommodation.check_in_time },
        { key: "check-out", label: strings.detail.checkOutBy, text: accommodation.check_out_time },
      ])}
      description={accommodation.description}
      quote={content?.quote}
      bookLabel={messages.nav.book}
      booking={{
        title: messages.booking.book,
        text: messages.booking.bookText,
        panel: <StayBookingPanel booking={booking} />,
        busy: isSearching,
      }}
      faqTitle={strings.detail.goodToKnow}
      faq={faqFrom(content, [
        {
          key: "check-in",
          question: strings.detail.checkInAndOut,
          answer: strings.detail.checkInOutTimes(accommodation.check_in_time, accommodation.check_out_time),
        },
        gettingHere,
      ])}
      modules={content?.modules?.length ? <Modules modules={content.modules} embedded /> : undefined}
      related={{
        title: messages.booking.otherStays,
        href: routes.stays(booking.params),
        linkLabel: messages.offerings.seeAll,
        tiles: others,
        wide: true,
      }}
      renderStickyBar={(scrollToBooking) => (
        <>
          {offerState.status === "available" ? (
            <Price
              layout="stacked"
              amount={offerState.offer.total?.formatted}
              unit={strings.stays.nights(offerState.offer.nights ?? 0)}
            />
          ) : offerState.status === "unavailable" ? (
            <p className="min-w-0 text-small text-muted-foreground">
              {stayUnavailableText(offerState.reason, accommodation, strings.stays)}
            </p>
          ) : (
            <Price
              layout="stacked"
              prefix={strings.stays.from}
              amount={accommodation.lowest_nightly_rate.formatted}
              unit={strings.stays.perNight}
            />
          )}
          {offerState.status === "available" ? (
            <Button variant="default" onClick={() => void addStay()} disabled={isAdding || isSearching}>
              {isAdding ? strings.stays.adding : strings.stays.addToCart}
            </Button>
          ) : (
            <Button
              variant={offerState.status === "undated" ? "default" : "outline"}
              onClick={() => {
                scrollToBooking()
                setDatesOpen(true)
              }}
            >
              {offerState.status === "undated" ? strings.stays.chooseDates : strings.stays.changeDates}
            </Button>
          )}
        </>
      )}
    />
  )
}

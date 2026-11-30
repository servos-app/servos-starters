import { priceRange, useAccommodations, useService, useServices } from "@servos/react"

import { useBooking } from "@/components/servos/booking-provider"
import { PriceLine } from "@/components/servos/price-line"
import { ServiceBooking } from "@/components/servos/service-booking"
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

export function ExperiencesIndex() {
  const { strings, routes } = useBooking()
  const messages = useMessages()
  const { services, isLoading, error } = useServices()

  return (
    <OfferingIndex
      section="experiences"
      title={strings.offerings.experiences}
      status={isLoading ? "loading" : error ? "failed" : "ready"}
      message={
        error ? strings.offerings.couldNotLoad : services?.length === 0 ? strings.offerings.noExperiences : undefined
      }
      detailsLabel={messages.booking.details}
      entries={(services ?? []).map((service) => {
        const prices = priceRange(service.service_variants)
        return {
          id: service.public_id,
          href: routes.experience(service.public_id),
          name: service.name,
          label: strings.offerings.duration(service.default_duration_minutes),
          text: service.short_description,
          photo: photosFrom(service.thumbnail ? [service.thumbnail, ...service.medias] : service.medias)[0],
          aside: prices && (
            <PriceLine
              amount={prices.min}
              from={prices.from}
              unit={service.booking_mode === "shared" ? strings.offerings.perPerson : undefined}
            />
          ),
        }
      })}
    />
  )
}

export function ExperienceDetail({ id, content }: { id: string; content?: OfferingContent | null }) {
  const { strings: all, routes } = useBooking()
  const strings = all.experiences
  const messages = useMessages()
  const { service, error } = useService(id)
  const stays = useStayTiles(useAccommodations().accommodations)
  const gettingHere = useGettingHere()

  if (error) return <DetailError message={strings.couldNotLoad} />
  if (!service) return <DetailSkeleton />

  const isShared = service.booking_mode === "shared"
  const variants = service.service_variants
  const prices = priceRange(variants)

  return (
    <OfferingDetail
      title={service.name}
      intro={content?.intro || service.short_description}
      photos={photosFrom(service.medias, content?.photos)}
      rows={[
        ...amenityRows(content),
        variants.length > 1
          ? { key: "options", label: strings.factOptions, text: strings.optionsToChooseFrom(variants.length) }
          : {
              key: "duration",
              label: strings.factDuration,
              text: strings.duration(variants[0]?.duration_minutes ?? service.default_duration_minutes),
            },
        {
          key: "session",
          label: strings.factSession,
          text: isShared ? strings.sharedUpTo(service.capacity) : strings.privateSession,
        },
      ]}
      description={service.description}
      quote={content?.quote}
      bookLabel={strings.chooseTime}
      booking={{ title: messages.booking.book, panel: <ServiceBooking service={service} /> }}
      faqTitle={all.detail.goodToKnow}
      faq={faqFrom(content, [gettingHere])}
      modules={content?.modules?.length ? <Modules modules={content.modules} embedded /> : undefined}
      related={{
        title: strings.stayTheNight,
        href: routes.stays(),
        linkLabel: messages.offerings.seeAll,
        tiles: stays,
        wide: true,
      }}
      renderStickyBar={(scrollToBooking) => (
        <>
          {prices ? (
            <Price
              layout="stacked"
              amount={variants.length > 1 ? strings.from(prices.min.formatted) : prices.min.formatted}
              unit={isShared ? strings.perPerson : strings.perBooking}
            />
          ) : (
            <p className="min-w-0 text-small text-muted-foreground">{strings.notBookableOnline}</p>
          )}
          <Button variant={prices ? "default" : "outline"} onClick={scrollToBooking}>
            {strings.chooseTime}
          </Button>
        </>
      )}
    />
  )
}

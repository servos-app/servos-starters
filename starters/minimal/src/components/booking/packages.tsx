import { packageComponentGroups, usePackage, usePackageBooking, usePackages, type Package } from "@servos/react"
import { useState } from "react"

import { useBooking } from "@/components/servos/booking-provider"
import { PackageBookingPanel } from "@/components/servos/package-booking"
import { PackageComponentName } from "@/components/servos/package-component-name"
import { PriceLine } from "@/components/servos/price-line"
import { Button } from "@/components/ui/button"
import { Price } from "@/components/ui/price"
import { useMessages } from "@/i18n/use-locale"
import { Modules } from "@/modules/render"

import { OfferingDetail, type DetailRow } from "./offering-detail"
import { OfferingIndex } from "./offering-index"
import { photosFrom } from "./photo"
import { amenityRows, DetailError, DetailSkeleton, faqFrom, useGettingHere, type OfferingContent } from "./shared"

export function PackagesIndex() {
  const { strings, routes } = useBooking()
  const messages = useMessages()
  const { packages, isLoading, error } = usePackages()

  return (
    <OfferingIndex
      section="packages"
      title={strings.offerings.packages}
      status={isLoading ? "loading" : error ? "failed" : "ready"}
      message={
        error ? strings.offerings.couldNotLoad : packages?.length === 0 ? strings.offerings.noPackages : undefined
      }
      detailsLabel={messages.booking.details}
      entries={(packages ?? []).map((servosPackage) => ({
        id: servosPackage.public_id,
        href: routes.package(servosPackage.public_id),
        name: servosPackage.name,
        label: servosPackage.dates_label,
        text: servosPackage.short_description,
        photo: photosFrom(servosPackage.medias)[0],
        aside: servosPackage.price_range && (
          <PriceLine
            amount={servosPackage.price_range.min}
            from={servosPackage.price_range.from}
            unit={servosPackage.price_unit_label}
          />
        ),
      }))}
    />
  )
}

export function PackageDetail({ id, content }: { id: string; content?: OfferingContent | null }) {
  const strings = useBooking().strings.packages
  const { servosPackage, error } = usePackage(id)

  if (error) return <DetailError message={strings.couldNotLoad} />
  if (!servosPackage) return <DetailSkeleton />
  return <LoadedPackage servosPackage={servosPackage} content={content} />
}

function LoadedPackage({ servosPackage, content }: { servosPackage: Package; content?: OfferingContent | null }) {
  const { strings: all } = useBooking()
  const strings = all.packages
  const messages = useMessages()
  const booking = usePackageBooking(servosPackage)
  const [datesOpen, setDatesOpen] = useState(false)
  const gettingHere = useGettingHere()

  const includes: DetailRow[] = packageComponentGroups(servosPackage)
    .filter(({ component }) => component.booking_role !== "room")
    .map(({ component, copies }) => ({
      key: component.public_id,
      label: <PackageComponentName count={copies.length} name={component.name} />,
      text:
        component.inclusion === "included"
          ? strings.includedItem(strings.quantity[component.quantity_rule])
          : strings.optionalItem(
              [component.price?.formatted, strings.quantity[component.quantity_rule]].filter(Boolean).join(" "),
              component.prices_vary,
            ),
    }))

  return (
    <OfferingDetail
      title={servosPackage.name}
      intro={content?.intro || servosPackage.short_description}
      photos={photosFrom(servosPackage.medias, content?.photos)}
      rows={[
        ...amenityRows(content),
        { key: "dates", label: strings.factDates, text: servosPackage.dates_label },
        servosPackage.room_choices
          ? { key: "rooms", label: strings.factChooseFrom, text: servosPackage.room_choices }
          : { key: "price", label: strings.factPrice, text: servosPackage.price_label ?? "" },
        ...includes,
      ]}
      description={servosPackage.description}
      quote={content?.quote}
      bookLabel={booking.isStay ? strings.chooseDates : strings.addToCart}
      booking={{
        title: messages.booking.book,
        panel: <PackageBookingPanel booking={booking} datesOpen={datesOpen} onDatesOpenChange={setDatesOpen} />,
      }}
      faqTitle={all.detail.goodToKnow}
      faq={faqFrom(content, [gettingHere])}
      modules={content?.modules?.length ? <Modules modules={content.modules} embedded /> : undefined}
      renderStickyBar={(scrollToBooking) => (
        <>
          {servosPackage.price_label ? (
            <Price layout="stacked" amount={servosPackage.price_label} unit={servosPackage.name} />
          ) : (
            <p className="min-w-0 truncate text-small text-muted-foreground">{servosPackage.name}</p>
          )}
          <Button
            variant="default"
            onClick={() => {
              scrollToBooking()
              if (booking.isStay) setDatesOpen(true)
            }}
          >
            {booking.isStay ? strings.chooseDates : strings.addToCart}
          </Button>
        </>
      )}
    />
  )
}

import { usePass, usePasses, usePassPurchase, useServices } from "@servos/react"

import { useAddedHandler, useBooking } from "@/components/servos/booking-provider"
import { Link } from "@/components/servos/link"
import { PassPurchasePanel } from "@/components/servos/pass-purchase"
import { PriceLine } from "@/components/servos/price-line"
import { Button } from "@/components/ui/button"
import { Price } from "@/components/ui/price"
import { useMessages } from "@/i18n/use-locale"
import { Modules } from "@/modules/render"

import { OfferingDetail } from "./offering-detail"
import { OfferingIndex } from "./offering-index"
import { photosFrom } from "./photo"
import { amenityRows, DetailError, DetailSkeleton, faqFrom, useGettingHere, type OfferingContent } from "./shared"

const VALIDITY_PREFIX = /^Valid for /

export function PassesIndex() {
  const { strings, routes } = useBooking()
  const messages = useMessages()
  const { passes, isLoading, error } = usePasses()

  return (
    <OfferingIndex
      section="passes"
      title={strings.offerings.passes}
      status={isLoading ? "loading" : error ? "failed" : "ready"}
      message={error ? strings.offerings.couldNotLoad : passes?.length === 0 ? strings.offerings.noPasses : undefined}
      detailsLabel={messages.booking.details}
      entries={(passes ?? []).map((pass) => ({
        id: pass.public_id,
        href: routes.pass(pass.public_id),
        name: pass.name,
        label: pass.human_validity,
        text: pass.short_description,
        photo: photosFrom(pass.thumbnail ? [pass.thumbnail, ...pass.medias] : pass.medias)[0],
        aside: (
          <PriceLine
            amount={pass.price}
            unit={pass.unit_count > 1 ? strings.offerings.perUse(pass.unit_price.formatted) : undefined}
          />
        ),
      }))}
    />
  )
}

export function PassDetail({ id, content }: { id: string; content?: OfferingContent | null }) {
  const { strings, routes } = useBooking()
  const messages = useMessages()
  const { pass, error } = usePass(id)
  const { services = [] } = useServices()
  const handleAdded = useAddedHandler({})
  const raw = usePassPurchase(pass)
  const purchase = { ...raw, addToCart: () => raw.addToCart().then(handleAdded) }
  const gettingHere = useGettingHere()

  if (error) return <DetailError message={strings.passes.couldNotLoad} />
  if (!pass) return <DetailSkeleton />

  const serviceFor = (variantId: string) =>
    services.find((service) => service.service_variants.some((variant) => variant.public_id === variantId))

  return (
    <OfferingDetail
      title={pass.name}
      intro={content?.intro || pass.short_description}
      photos={photosFrom(pass.medias, content?.photos)}
      rows={[
        ...amenityRows(content),
        { key: "uses", label: strings.passes.usesLabel, text: strings.passes.uses(pass.unit_count) },
        { key: "validity", label: strings.passes.validity, text: pass.human_validity.replace(VALIDITY_PREFIX, "") },
        { key: "per-use", label: strings.passes.pricePerUse, text: pass.unit_price.formatted },
      ]}
      description={pass.description}
      quote={content?.quote}
      bookLabel={strings.passes.addToCart}
      booking={{ title: messages.booking.book, panel: <PassPurchasePanel pass={pass} purchase={purchase} /> }}
      faqTitle={strings.detail.goodToKnow}
      faq={faqFrom(content, [
        pass.eligibilities.length > 0
          ? {
              key: "use-it-for",
              question: messages.booking.useItFor,
              answer: (
                <ul className="flex flex-col gap-1">
                  {pass.eligibilities.map((eligibility) => {
                    const service = serviceFor(eligibility.id)
                    return (
                      <li key={eligibility.id}>
                        {service ? (
                          <Link href={routes.experience(service.public_id)} className="link-underline">
                            {eligibility.name}
                          </Link>
                        ) : (
                          eligibility.name
                        )}
                      </li>
                    )
                  })}
                </ul>
              ),
            }
          : null,
        {
          key: "how-it-works",
          question: strings.detail.howItWorks,
          answer: (
            <ol className="flex list-inside list-decimal flex-col gap-1">
              {strings.passes.howItWorks.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          ),
        },
        gettingHere,
      ])}
      modules={content?.modules?.length ? <Modules modules={content.modules} embedded /> : undefined}
      renderStickyBar={() => (
        <>
          <Price
            layout="stacked"
            amount={pass.price.formatted}
            unit={strings.passes.perUse(pass.unit_price.formatted)}
          />
          <Button variant="default" onClick={() => void purchase.addToCart()} disabled={purchase.isAdding}>
            {purchase.isAdding ? strings.passes.adding : strings.passes.addToCart}
          </Button>
        </>
      )}
    />
  )
}

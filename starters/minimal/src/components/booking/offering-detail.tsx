import { useEffect, useRef, useState, type ReactNode } from "react"

import { Faq, type FaqItem } from "@/components/site/faq"
import { ButtonLink } from "@/components/site/href-link"
import { OfferingTile, type Tile } from "@/components/site/offering-tile"
import { Button } from "@/components/ui/button"
import { Row, Rows } from "@/components/ui/rows"
import { ScrollRow } from "@/components/ui/scroll-row"
import { Section } from "@/components/ui/section"
import { SectionHeading } from "@/components/ui/section-heading"
import { useMessages } from "@/i18n/use-locale"
import { cn } from "@/lib/utils"

import { Photo, type PhotoItem } from "./photo"

/** One line in the facts list: a text, or a label and a value. */
export interface DetailRow {
  key: string
  label?: ReactNode
  text: ReactNode
}

export interface DetailRelated {
  title: string
  href: string
  linkLabel: string
  tiles: Tile[]
  wide: boolean
}

/**
 * An offering's page, laid out like a hotel's room page:
 *
 * 1. A full-width photo under the header.
 * 2. The name on the left. The intro and a "Book" button on the right, after a thin line.
 * 3. The facts as lined rows on the left, a tall photo on the right.
 * 4. The booking panel from the kit, in a grey band.
 * 5. The other photos in two offset columns, with the description and a quote between them.
 * 6. Questions and answers, then extra Sanity modules, then other offerings in a grey band.
 *
 * On small screens a bar at the bottom shows the price until the booking band is in view.
 */
export function OfferingDetail({
  title,
  intro,
  photos,
  rows,
  description,
  quote,
  bookLabel,
  booking,
  renderStickyBar,
  faqTitle,
  faq,
  modules,
  related,
}: {
  title: string
  intro?: string | null
  photos: PhotoItem[]
  rows: DetailRow[]
  description?: string | null
  quote?: { text?: string | null; source?: string | null } | null
  bookLabel: string
  booking: { title: string; text?: string | null; panel: ReactNode; busy?: boolean }
  renderStickyBar: (scrollToBooking: () => void) => ReactNode
  faqTitle: string
  faq?: FaqItem[]
  modules?: ReactNode
  related?: DetailRelated | null
}) {
  const messages = useMessages()
  const [bookingElement, setBookingElement] = useState<HTMLElement | null>(null)
  const [bookingInView, setBookingInView] = useState(false)
  const stickyBarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!bookingElement) return
    const observer = new IntersectionObserver(([entry]) => setBookingInView(entry.isIntersecting))
    observer.observe(bookingElement)
    return () => observer.disconnect()
  }, [bookingElement])

  useEffect(() => {
    if (stickyBarRef.current) stickyBarRef.current.inert = bookingInView
  }, [bookingInView])

  function scrollToBooking() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    bookingElement?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
  }

  const [hero, tall, ...rest] = photos
  const hasStory = Boolean(description || quote?.text || rest.length)

  return (
    <>
      <article className="page-end">
        <div data-header-tone="dark" className="relative -mt-(--header-height) h-[min(82svh,60rem)] bg-night">
          {/* The header is see-through over the dark top edge only. Lower down it turns solid, so it stays readable over a bright photo. */}
          <div data-header-tone="light" className="absolute inset-0">
            <Photo photo={hero} alt={title} sizes="100vw" eager className="absolute inset-0" />
          </div>
          <div
            aria-hidden
            data-header-tone="dark"
            className="absolute inset-x-0 top-0 h-48 bg-linear-to-b from-black/45 to-transparent"
          />
        </div>

        <header className="split container gap-y-8 pt-12 md:pt-16">
          <h1 className="text-display text-balance">{title}</h1>
          <div className="flex flex-col items-start gap-6 md:border-l md:border-foreground md:pl-grid">
            {intro && <p className="max-w-[52ch] text-body text-pretty">{intro}</p>}
            <Button variant="default" onClick={scrollToBooking}>
              {bookLabel}
            </Button>
          </div>
        </header>

        {(rows.length > 0 || tall) && (
          <section className="split container mt-12 items-start gap-y-grid md:mt-16">
            <Rows columns={2} className={cn(tall ? "md:sticky-below-header" : "md:col-span-2")}>
              {rows.map((row) => (
                <Row key={row.key} label={row.label}>
                  {row.text}
                </Row>
              ))}
            </Rows>
            {tall && <Photo photo={tall} sizes="(min-width: 48rem) 50vw, 100vw" className="aspect-4/5" />}
          </section>
        )}

        <Section
          ref={setBookingElement}
          tone="band"
          space="lg"
          aria-busy={booking.busy}
          className="mt-20 scroll-mt-(--header-height) md:mt-28"
        >
          <div className="split container gap-y-10">
            <div>
              <h2 className="text-title">{booking.title}</h2>
              {booking.text && <p className="mt-6 max-w-[44ch] text-small">{booking.text}</p>}
            </div>
            <div className="min-w-0">{booking.panel}</div>
          </div>
        </Section>

        {hasStory && <Story description={description} quote={quote} photos={rest} />}

        {faq && faq.length > 0 && (
          <div className="mt-20 md:mt-28">
            <Faq title={faqTitle} items={faq} />
          </div>
        )}

        {modules && <div className="mt-20 md:mt-28">{modules}</div>}

        {related && related.tiles.length > 0 && (
          <Section tone="band" space="lg" className="mt-20 md:mt-28">
            <SectionHeading
              title={related.title}
              action={<ButtonLink href={related.href}>{related.linkLabel}</ButtonLink>}
              className="container"
            />
            <ScrollRow perView={4} previousLabel={messages.offerings.previous} nextLabel={messages.offerings.next}>
              {related.tiles.map((tile) => (
                <OfferingTile key={tile.id} tile={tile} wide={related.wide} />
              ))}
            </ScrollRow>
          </Section>
        )}
      </article>

      <div
        ref={stickyBarRef}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background px-gutter pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden",
          "transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-opacity",
          bookingInView && "pointer-events-none translate-y-full opacity-0 duration-200 motion-reduce:translate-y-0",
        )}
      >
        <div className="flex items-center justify-between gap-4">{renderStickyBar(scrollToBooking)}</div>
      </div>
    </>
  )
}

/**
 * The rest of the photos in two columns. The right column starts lower, so the photos sit offset.
 * The description opens the right column; the quote sits in the left column after the first photo.
 */
function Story({
  description,
  quote,
  photos,
}: {
  description?: string | null
  quote?: { text?: string | null; source?: string | null } | null
  photos: PhotoItem[]
}) {
  const left = photos.filter((_, index) => index % 2 === 0)
  const right = photos.filter((_, index) => index % 2 === 1)
  const sizes = "(min-width: 48rem) 50vw, 100vw"

  return (
    <section className="split container mt-20 gap-y-grid md:mt-28">
      <div className="flex flex-col gap-grid max-md:order-last">
        {left.map((photo, index) => (
          <div key={photo.key} className="contents">
            <Photo photo={photo} sizes={sizes} className={index % 2 === 0 ? "aspect-4/3" : "aspect-4/5"} />
            {index === 0 && quote?.text && <Quote text={quote.text} source={quote.source} />}
          </div>
        ))}
        {left.length === 0 && quote?.text && <Quote text={quote.text} source={quote.source} />}
      </div>
      <div className="flex flex-col gap-grid">
        {description && (
          <p className="max-w-[52ch] py-6 text-body text-pretty whitespace-pre-line md:px-grid md:py-16">
            {description}
          </p>
        )}
        {right.map((photo, index) => (
          <Photo
            key={photo.key}
            photo={photo}
            sizes={sizes}
            className={index % 2 === 0 ? "aspect-4/5" : "aspect-4/3"}
          />
        ))}
      </div>
    </section>
  )
}

function Quote({ text, source }: { text: string; source?: string | null }) {
  return (
    <figure className="py-8 md:py-16">
      <blockquote className="max-w-[24ch] text-heading">“{text}”</blockquote>
      {source && <figcaption className="mt-6 text-small">{source}</figcaption>}
    </figure>
  )
}

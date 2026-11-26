import type { ReactNode } from "react"

import { ButtonLink, HrefLink } from "@/components/site/href-link"
import { Row, Rows } from "@/components/ui/rows"
import type { BookingSection } from "@/config/booking"
import { cn } from "@/lib/utils"

import { BookingNav } from "./booking-nav"
import { Photo, type PhotoItem } from "./photo"

export interface IndexEntry {
  id: string
  href: string
  name: string
  /** A short line above the name: a date, a duration. */
  label?: string | null
  text?: string | null
  photo?: PhotoItem
  /** Price and buttons from the kit, under the text. */
  aside?: ReactNode
}

/**
 * A booking section's list page, laid out like a hotel's rooms page:
 * the section menu, a big title, an index of names, then one row per offering.
 * Each row is a photo and a column with the name and details, which sticks under the header while the photo scrolls.
 * Rows take turns: photo left, then photo right.
 */
export function OfferingIndex({
  section,
  title,
  intro,
  toolbar,
  entries,
  status,
  message,
  detailsLabel,
  after,
}: {
  section: BookingSection
  title: string
  intro?: string | null
  /** Shown above the rows, for example the stay search. */
  toolbar?: ReactNode
  entries: IndexEntry[]
  status: "loading" | "ready" | "failed"
  /** The text for "failed" or for an empty list. */
  message?: string
  detailsLabel: string
  /** Shown under the rows, for example "Show unavailable stays". */
  after?: ReactNode
}) {
  const cover = entries[0]?.photo

  return (
    <div className="page-end">
      <header className="container pt-10 md:pt-14">
        <BookingNav current={section} />
        <h1 className="mt-10 max-w-[14ch] text-display text-balance md:mt-16">{title}</h1>
      </header>

      {entries.length > 1 && (
        <div className="split container mt-14 gap-y-grid md:mt-20 md:items-end">
          <div className="flex flex-col gap-12">
            {intro && <p className="max-w-[48ch] text-body">{intro}</p>}
            <Rows columns={2}>
              {entries.map((entry) => (
                <Row key={entry.id} className="p-0">
                  <a
                    href={`#${entry.id}`}
                    className="flex min-h-11 items-center transition-[color] duration-150 outline-none hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {entry.name}
                  </a>
                </Row>
              ))}
            </Rows>
          </div>
          {cover && (
            <Photo photo={cover} sizes="(min-width: 48rem) 50vw, 100vw" eager className="aspect-4/3 max-md:hidden" />
          )}
        </div>
      )}

      {toolbar && <div className="container mt-14 md:mt-20">{toolbar}</div>}

      {status === "loading" && (
        <div className="container mt-14 md:mt-20" aria-hidden>
          {[0, 1].map((row) => (
            <div key={row} className="split gap-y-grid border-t border-border py-grid">
              <div className="aspect-4/3 bg-secondary" />
              <div className="h-16 w-2/3 bg-secondary" />
            </div>
          ))}
        </div>
      )}

      {status !== "loading" && message && <p className="container mt-14 text-body md:mt-20">{message}</p>}

      {entries.length > 0 && (
        <ol className="mt-14 md:mt-20">
          {entries.map((entry, index) => (
            <li key={entry.id} id={entry.id} className="container scroll-mt-[calc(var(--header-height)+1rem)]">
              <article className="split gap-y-6 border-t border-foreground/60 py-grid">
                <HrefLink
                  href={entry.href}
                  tabIndex={-1}
                  aria-hidden
                  className={cn("group block", index % 2 === 1 && "md:order-last")}
                >
                  <Photo
                    photo={entry.photo}
                    sizes="(min-width: 48rem) 50vw, 100vw"
                    className="aspect-4/3 [&_img]:transition-[opacity,scale] [&_img]:duration-700 [&_img]:ease-out motion-reduce:[&_img]:transition-opacity [@media(hover:hover)]:group-hover:[&_img]:scale-[1.03]"
                  />
                </HrefLink>
                <div>
                  <div className="flex flex-col gap-8 md:sticky-below-header">
                    <div>
                      {entry.label && <p className="mb-3 text-small text-muted-foreground">{entry.label}</p>}
                      <h2 className="text-title text-balance">
                        <HrefLink href={entry.href} className="outline-none focus-visible:underline">
                          {entry.name}
                        </HrefLink>
                      </h2>
                    </div>
                    {entry.text && <p className="max-w-[46ch] text-body text-pretty">{entry.text}</p>}
                    {entry.aside}
                    <ButtonLink href={entry.href} className="w-fit">
                      {detailsLabel}
                    </ButtonLink>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ol>
      )}

      {after && <div className="container mt-10 flex justify-center">{after}</div>}
    </div>
  )
}

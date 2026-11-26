import { LinkButtons } from "@/components/site/cms-link"
import { SanityImage } from "@/components/site/sanity-image"
import { cn } from "@/lib/utils"

import type { ModuleProps } from "../types"

/**
 * The top of a page: a small label, the big heading on the left, short facts on the right,
 * then a wide photo that opens to full width as the visitor scrolls (`.hero-media` in app.css).
 * A blank line in the text starts a new column. Dark heroes sit under the header in black.
 */
export function Hero({ eyebrow, heading, text, image, links, tone, index }: ModuleProps<"module.hero">) {
  const Heading = index === 0 ? "h1" : "h2"
  const dark = tone === "dark"
  const columns = text?.split(/\n\s*\n/).filter(Boolean) ?? []

  return (
    <section
      data-header-tone={dark ? "dark" : undefined}
      className={cn(dark && "tone-dark", dark && index === 0 && "-mt-(--header-height) pt-(--header-height)")}
    >
      <div className="container grid gap-10 pt-14 pb-12 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-end md:gap-grid md:pt-24 md:pb-16">
        <div className="fit-column">
          {eyebrow && <p className="mb-6 text-small text-trim">{eyebrow}</p>}
          <Heading className="text-display text-balance">{heading}</Heading>
        </div>
        <div className="@container flex flex-col items-start gap-8">
          {columns.length > 0 && (
            <div className={cn("grid w-full gap-6 @md:gap-grid", columns.length > 1 && "@md:grid-cols-2")}>
              {columns.map((column) => (
                <p
                  key={column}
                  className={cn("whitespace-pre-line", columns.length > 1 ? "text-small" : "max-w-[48ch] text-body")}
                >
                  {column}
                </p>
              ))}
            </div>
          )}
          <LinkButtons links={links} />
        </div>
      </div>
      {image?.asset && (
        <div data-header-tone="light" className="hero-media h-[min(78svh,56rem)]">
          <SanityImage image={image} cover priority={index === 0} sizes="100vw" className="size-full" />
        </div>
      )}
    </section>
  )
}

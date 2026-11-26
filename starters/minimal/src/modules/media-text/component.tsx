import { LinkButtons } from "@/components/site/cms-link"
import { RichText } from "@/components/site/rich-text"
import { SanityImage } from "@/components/site/sanity-image"
import { cn } from "@/lib/utils"

import type { ModuleProps } from "../types"

/**
 * A photo and a text column side by side. The heading, text and buttons stay together
 * and stick under the header while the photo scrolls past, so the column never looks empty.
 */
export function MediaText({ heading, image, content, links, imageSide }: ModuleProps<"module.mediaText">) {
  return (
    <section className="split container gap-y-10">
      <SanityImage
        image={image}
        aspect={4 / 5}
        sizes="(min-width: 48rem) 50vw, 100vw"
        className={cn("w-full", imageSide !== "end" && "md:order-first", imageSide === "end" && "md:order-last")}
      />
      <div>
        <div className="flex flex-col gap-8 md:sticky-below-header">
          {heading && <h2 className="text-title text-balance">{heading}</h2>}
          <div className="max-w-[52ch]">
            <RichText value={content} />
            <LinkButtons links={links} className="mt-8" />
          </div>
        </div>
      </div>
    </section>
  )
}

import { CmsLink } from "@/components/site/cms-link"
import { SanityImage } from "@/components/site/sanity-image"
import { buttonVariants } from "@/components/ui/button"
import { SectionHeading } from "@/components/ui/section-heading"
import { cn } from "@/lib/utils"

import type { ModuleProps } from "../types"

/** In every six photos, the third and fourth are wide: small, small, wide / wide, small, small. */
const isWide = (index: number) => index % 6 === 2 || index % 6 === 3

export function Gallery({ heading, links, images }: ModuleProps<"module.gallery">) {
  if (!images?.length) return null
  const link = links?.[0]

  return (
    <section className="container">
      <SectionHeading title={heading} action={link && <CmsLink link={link} className={buttonVariants()} />} />
      <div className="grid auto-rows-[clamp(11rem,26vw,30rem)] grid-cols-2 gap-grid md:grid-cols-4">
        {images.map((image, index) => (
          <SanityImage
            key={image._key}
            image={image}
            cover
            sizes={isWide(index) ? "(min-width: 48rem) 50vw, 100vw" : "(min-width: 48rem) 25vw, 50vw"}
            className={cn("size-full", isWide(index) && "col-span-2")}
          />
        ))}
      </div>
    </section>
  )
}

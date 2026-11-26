import { LinkButtons } from "@/components/site/cms-link"
import { SanityImage } from "@/components/site/sanity-image"

import type { ModuleProps } from "../types"

/** A full-width photo. The heading and text sit on it at the bottom left, the button at the right. */
export function Banner({ image, heading, text, links }: ModuleProps<"module.banner">) {
  return (
    <section className="relative isolate overflow-hidden text-white">
      <SanityImage image={image} cover sizes="100vw" className="absolute inset-0 -z-20 size-full" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-black/30" />
      <div className="container flex min-h-[min(62svh,36rem)] flex-col justify-end gap-8 py-10 md:flex-row md:items-end md:justify-between md:py-14">
        <div>
          <h2 className="max-w-[18ch] text-title">{heading}</h2>
          {text && <p className="mt-5 max-w-[52ch] text-small">{text}</p>}
        </div>
        <LinkButtons links={links} onImage />
      </div>
    </section>
  )
}

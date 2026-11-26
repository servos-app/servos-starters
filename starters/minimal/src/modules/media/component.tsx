import { SanityImage } from "@/components/site/sanity-image"
import { cn } from "@/lib/utils"

import type { ModuleProps } from "../types"

const ASPECTS: Record<string, number> = { "16/9": 16 / 9, "4/3": 4 / 3, "1/1": 1, "3/4": 3 / 4 }

/** One photo, inside the page edges or full width, with an optional caption. */
export function Media({ image, caption, aspect, width }: ModuleProps<"module.media">) {
  const full = width === "full"

  return (
    <figure className={cn(!full && "container")}>
      <SanityImage
        image={image}
        aspect={aspect ? ASPECTS[aspect] : undefined}
        sizes={full ? "100vw" : "(min-width: 120rem) 116rem, 100vw"}
        className="w-full"
      />
      {caption && <figcaption className={cn("mt-4 text-small", full && "container")}>{caption}</figcaption>}
    </figure>
  )
}

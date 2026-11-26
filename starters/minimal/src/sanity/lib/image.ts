import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url"

import { env } from "@/config/env"

const builder = createImageUrlBuilder({
  projectId: env.sanityProjectId ?? "missing",
  dataset: env.sanityDataset,
})

/** Image URLs with crop, hotspot and the best format for the browser. */
export function urlFor(source: SanityImageSource) {
  return builder.image(source).auto("format").fit("max")
}

export type { SanityImageSource }

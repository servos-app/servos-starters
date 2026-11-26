import type { CSSProperties } from "react"

import { FadeImage } from "@/components/ui/media"
import { cn } from "@/lib/utils"
import type { ImageData } from "@/modules/types"
import { urlFor } from "@/sanity/lib/image"

const WIDTHS = [384, 640, 828, 1080, 1440, 1920, 2560]

/**
 * A Sanity image with srcset, hotspot and a blurred placeholder.
 *
 * - `aspect` (width / height) crops on the server around the hotspot.
 * - `cover` fills the parent with object-fit: cover, focused on the hotspot.
 * - `priority` is for the first large image on the page: no lazy load, no fade.
 * Other images fade in once loaded, over the blurred placeholder.
 */
export function SanityImage({
  image,
  sizes,
  aspect,
  cover = false,
  priority = false,
  className,
}: {
  image: ImageData | null | undefined
  sizes: string
  aspect?: number
  cover?: boolean
  priority?: boolean
  className?: string
}) {
  // No photo yet: keep the box, so the layout holds while an editor adds one.
  if (!image?.asset) {
    if (!aspect && !cover) return null
    return (
      <div aria-hidden className={cn("bg-secondary", className)} style={aspect ? { aspectRatio: aspect } : undefined} />
    )
  }

  const ratio = aspect ?? image.aspectRatio ?? 3 / 2
  const source = (width: number) => {
    const url = urlFor(image).width(width)
    return aspect
      ? url
          .height(Math.round(width / aspect))
          .fit("crop")
          .url()
      : url.url()
  }

  const style: CSSProperties = {}
  if (cover && image.hotspot) {
    style.objectPosition = `${(image.hotspot.x ?? 0.5) * 100}% ${(image.hotspot.y ?? 0.5) * 100}%`
  }
  if (image.lqip) {
    style.backgroundImage = `url(${image.lqip})`
    style.backgroundSize = "cover"
    style.backgroundPosition = style.objectPosition ?? "center"
  }

  return (
    <FadeImage
      src={source(1440)}
      srcSet={WIDTHS.map((width) => `${source(width)} ${width}w`).join(", ")}
      sizes={sizes}
      width={1440}
      height={Math.round(1440 / ratio)}
      alt={image.alt ?? ""}
      priority={priority}
      style={style}
      className={cn("bg-muted", cover && "object-cover", className)}
    />
  )
}

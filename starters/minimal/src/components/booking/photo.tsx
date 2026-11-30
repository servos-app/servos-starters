import type { Media } from "@servos/react"

import { SanityImage } from "@/components/site/sanity-image"
import { FadeImage, MediaFrame } from "@/components/ui/media"
import type { ImageData } from "@/modules/types"

/** A photo from SERVOS (`media`) or from Sanity (`image`). Sanity photos win when an editor adds them. */
export interface PhotoItem {
  key: string
  media?: Media
  image?: ImageData
}

export function photosFrom(medias: Media[] | undefined, images?: (ImageData & { _key: string })[] | null): PhotoItem[] {
  if (images?.length) return images.map((image) => ({ key: image._key, image }))
  return (medias ?? []).map((media) => ({ key: media.id, media }))
}

/**
 * One photo that fills its box. The box has the size; the photo covers it.
 * SERVOS photos fade in when they have loaded. Sanity photos have their own blurred placeholder.
 */
export function Photo({
  photo,
  alt = "",
  sizes,
  eager = false,
  className,
}: {
  photo: PhotoItem | undefined
  alt?: string
  sizes: string
  eager?: boolean
  className?: string
}) {
  return (
    <MediaFrame className={className}>
      {photo?.image ? (
        <SanityImage image={photo.image} cover sizes={sizes} priority={eager} className="absolute inset-0 size-full" />
      ) : photo?.media ? (
        <FadeImage
          src={photo.media.display_url || photo.media.file_url}
          srcSet={photo.media.srcset}
          sizes={sizes}
          alt={alt}
          priority={eager}
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}
    </MediaFrame>
  )
}

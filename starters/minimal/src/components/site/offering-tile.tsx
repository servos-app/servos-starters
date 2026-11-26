import { FadeImage, MediaFrame } from "@/components/ui/media"
import { cn } from "@/lib/utils"

import { HrefLink } from "./href-link"

export interface Tile {
  id: string
  href: string
  name: string
  text?: string | null
  label?: string | null
  image?: string | null
}

/**
 * One offering in a row: a photo, then the name, then a short text. No box around it.
 * `wide` tiles (rooms, packages) use a 4:3 photo and a name in capitals.
 * Tall tiles (experiences, events, passes) use a 4:5 photo, a small label and a plain name.
 */
export function OfferingTile({ tile, wide }: { tile: Tile; wide: boolean }) {
  return (
    <HrefLink href={tile.href} className="group block">
      <MediaFrame className={wide ? "aspect-4/3" : "aspect-4/5"}>
        {tile.image && (
          <FadeImage
            src={tile.image}
            alt=""
            className="size-full object-cover transition-[opacity,scale] duration-700 ease-out motion-reduce:transition-opacity [@media(hover:hover)]:group-hover:scale-[1.03]"
          />
        )}
      </MediaFrame>
      {tile.label && <p className="mt-4 text-micro uppercase text-trim">{tile.label}</p>}
      <h3 className={cn(wide ? "mt-5 text-subtitle" : "text-body", !wide && (tile.label ? "mt-1.5" : "mt-4"))}>
        {tile.name}
      </h3>
      {tile.text && <p className="mt-3 line-clamp-3 max-w-[38ch] text-small">{tile.text}</p>}
    </HrefLink>
  )
}

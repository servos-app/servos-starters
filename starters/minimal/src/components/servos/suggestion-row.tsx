import { type Media } from "@servos/react"
import { ChevronRight } from "lucide-react"
import type { ReactNode } from "react"

import { Link } from "@/components/servos/link"

export const LOW_CAPACITY = 3

const ROW =
  "group flex items-center gap-4 border-b border-border py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"

export function SuggestionRow({
  thumbnail,
  title,
  subtitle,
  href,
  onSelect,
}: {
  thumbnail?: Media | null
  title: string
  subtitle: ReactNode
  href?: string
  onSelect: () => void
}) {
  const content = (
    <>
      <div className="relative size-14 shrink-0 overflow-hidden bg-secondary">
        {thumbnail && (
          <img
            src={thumbnail.thumbnail_url}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-body decoration-1 underline-offset-4 group-hover:underline">{title}</span>
        <span className="truncate text-small text-muted-foreground tabular-nums">{subtitle}</span>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-colors duration-150 ease-out group-hover:text-foreground" />
    </>
  )

  if (href) {
    return (
      <Link href={href} onClick={onSelect} className={ROW}>
        {content}
      </Link>
    )
  }

  return (
    <button type="button" onClick={onSelect} className={ROW}>
      {content}
    </button>
  )
}

import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * A section's big heading, with an optional action on the right: a "Show more" button, a link.
 * On a narrow screen the action moves under the heading.
 *
 * ```tsx
 * <SectionHeading title="Our rooms" action={<a href="/rooms" className={buttonVariants()}>Show more</a>} />
 * ```
 */
export function SectionHeading({
  title,
  action,
  as: Heading = "h2",
  className,
}: {
  title?: ReactNode
  action?: ReactNode
  as?: "h1" | "h2" | "h3"
  className?: string
}) {
  if (!title && !action) return null
  return (
    <div className={cn("mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14", className)}>
      {title && <Heading className="max-w-[16ch] min-w-0 text-title">{title}</Heading>}
      {action && <div className="ml-auto">{action}</div>}
    </div>
  )
}

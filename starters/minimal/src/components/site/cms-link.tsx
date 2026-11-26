import type { ReactNode } from "react"

import { buttonVariants } from "@/components/ui/button"
import { useLocale } from "@/i18n/use-locale"
import { cn } from "@/lib/utils"
import type { LinkData } from "@/modules/types"
import { resolveHref } from "@/sanity/lib/links"

import { HrefLink } from "./href-link"

/** A link from Sanity. Renders nothing when the link has no target yet. */
export function CmsLink({ link, className, children }: { link: LinkData; className?: string; children?: ReactNode }) {
  const href = resolveHref(link, useLocale())
  if (!href) return null
  return (
    <HrefLink href={href} className={className}>
      {children ?? link.label}
    </HrefLink>
  )
}

/** Up to two pill buttons from Sanity. On a photo they are white; elsewhere they take the text colour. */
export function LinkButtons({
  links,
  onImage = false,
  className,
}: {
  links: LinkData[] | null | undefined
  onImage?: boolean
  className?: string
}) {
  if (!links?.length) return null
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {links.map((link) => (
        <CmsLink key={link._key} link={link} className={buttonVariants({ variant: onImage ? "light" : "outline" })} />
      ))}
    </div>
  )
}

import { useRouter } from "@tanstack/react-router"
import { forwardRef, type ComponentPropsWithoutRef, type MouseEvent } from "react"

import { buttonVariants, type ButtonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { isExternal } from "@/sanity/lib/links"

type HrefLinkProps = ComponentPropsWithoutRef<"a"> & { href: string }

/**
 * An <a href> that moves inside the app without a full page load.
 *
 * Sanity links and the SERVOS kit hand over finished addresses ("/nb/book/stays?adults=2").
 * TanStack's <Link> wants route ids and params instead, so this component takes the address
 * as it is. It is also BookingProvider's `linkComponent`.
 */
export const HrefLink = forwardRef<HTMLAnchorElement, HrefLinkProps>(function HrefLink(
  { href, onClick, onMouseEnter, onFocus, target, rel, children, ...props },
  ref,
) {
  const router = useRouter()
  const internal = href.startsWith("/") && !isExternal(href)
  // `href` replaces `to` at runtime (NavigateOptions.href). The types still ask for `to`.
  const destination = { href } as Parameters<typeof router.navigate>[0]

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    const newTab = target !== undefined && target !== "_self"
    if (!internal || event.defaultPrevented || event.button !== 0 || modified || newTab) return

    event.preventDefault()
    void router.navigate(destination)
  }

  function preload() {
    if (internal) router.preloadRoute(destination).catch(() => undefined)
  }

  return (
    <a
      ref={ref}
      href={href}
      target={target}
      rel={rel ?? (target === "_blank" ? "noreferrer" : undefined)}
      onClick={handleClick}
      onMouseEnter={(event) => {
        onMouseEnter?.(event)
        preload()
      }}
      onFocus={(event) => {
        onFocus?.(event)
        preload()
      }}
      {...props}
    >
      {children}
    </a>
  )
})

/**
 * A link that looks like a button. Same variants as `Button`.
 *
 * ```tsx
 * <ButtonLink href="/en/book">Book now</ButtonLink>
 * <ButtonLink href="/en/book" variant="default">Book now</ButtonLink>
 * ```
 */
export const ButtonLink = forwardRef<HTMLAnchorElement, HrefLinkProps & ButtonVariants>(function ButtonLink(
  { variant, size, className, ...props },
  ref,
) {
  return <HrefLink ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
})

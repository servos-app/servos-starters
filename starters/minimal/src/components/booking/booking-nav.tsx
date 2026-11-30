import { useAccommodations, useEvents, usePackages, usePasses, useServices } from "@servos/react"

import { useBooking } from "@/components/servos/booking-provider"
import { Link } from "@/components/servos/link"
import type { BookingSection } from "@/config/booking"
import { cn } from "@/lib/utils"

/** The row of booking sections above a booking page's title. Sections with nothing to book are hidden. */
export function BookingNav({ current, className }: { current: BookingSection | "home"; className?: string }) {
  const { routes, strings } = useBooking()
  const shown = {
    stays: Boolean(useAccommodations().accommodations?.length),
    packages: Boolean(usePackages().packages?.length),
    experiences: Boolean(useServices().services?.length),
    events: Boolean(useEvents().events?.length),
    passes: Boolean(usePasses().passes?.length),
  }
  const links = [
    {
      key: "home",
      label: strings.offerings.overview,
      href: routes.home(),
      shown: true,
    },
    {
      key: "stays",
      label: strings.offerings.stay,
      href: routes.stays(),
      shown: shown.stays,
    },
    {
      key: "packages",
      label: strings.offerings.packages,
      href: routes.packages(),
      shown: shown.packages,
    },
    {
      key: "experiences",
      label: strings.offerings.experiences,
      href: routes.experiences(),
      shown: shown.experiences,
    },
    {
      key: "events",
      label: strings.offerings.events,
      href: routes.events(),
      shown: shown.events,
    },
    {
      key: "passes",
      label: strings.offerings.passes,
      href: routes.passes(),
      shown: shown.passes,
    },
  ]

  return (
    <nav
      aria-label={strings.offerings.sectionsLabel}
      className={cn("-mx-gutter flex scrollbar-none gap-x-6 overflow-x-auto px-gutter sm:mx-0 sm:px-0", className)}
    >
      {links
        .filter((link) => link.shown)
        .map((link) => (
          <Link
            key={link.key}
            href={link.href}
            aria-current={link.key === current ? "page" : undefined}
            className={cn(
              "shrink-0 py-1 text-small whitespace-nowrap decoration-1 underline-offset-[0.3em] transition-[color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
              link.key === current ? "underline" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {link.label}
          </Link>
        ))}
    </nav>
  )
}

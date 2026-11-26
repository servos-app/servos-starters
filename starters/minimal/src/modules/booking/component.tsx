import { EventTickets } from "@/components/servos/event-tickets"
import { ExperienceBooking } from "@/components/servos/experience-booking"
import { PackageBooking } from "@/components/servos/package-booking"
import { PassPurchase } from "@/components/servos/pass-purchase"
import { StayBooking } from "@/components/servos/stay-booking"
import { Section } from "@/components/ui/section"
import { isBookingSection, type BookingSection } from "@/config/booking"

import type { ModuleProps } from "../types"

const widgets: Record<BookingSection, (id: string) => React.ReactNode> = {
  stays: (id) => <StayBooking accommodationId={id} shared />,
  experiences: (id) => <ExperienceBooking serviceId={id} />,
  events: (id) => <EventTickets eventId={id} />,
  passes: (id) => <PassPurchase passId={id} />,
  packages: (id) => <PackageBooking packageId={id} />,
}

export function Booking({ heading, text, offering }: ModuleProps<"module.booking">) {
  const section = offering?.section
  const id = offering?.id
  if (!isBookingSection(section) || !id) return null

  return (
    <Section tone="band" space="lg">
      <div className="split container items-start gap-y-10">
        <div>
          {heading && <h2 className="text-title text-balance">{heading}</h2>}
          {text && <p className="mt-6 max-w-[44ch] text-small">{text}</p>}
        </div>
        <div className="min-w-0">{widgets[section](id)}</div>
      </div>
    </Section>
  )
}

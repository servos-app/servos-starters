import { forwardRef, type ComponentPropsWithoutRef } from "react"

import { useBooking } from "@/components/servos/booking-provider"

type LinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & { href: string }

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(props, ref) {
  const Comp = useBooking().linkComponent

  return <Comp ref={ref} {...props} />
})

import { forwardRef, type ComponentPropsWithoutRef } from "react"
import { useServos } from "../provider"

type LinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & { href: string }

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(props, ref) {
  const Comp = useServos().linkComponent

  return <Comp ref={ref} {...props} />
})

import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

const sectionVariants = cva("", {
  variants: {
    /** `band` is the light grey band. `dark` is black, and the header turns see-through over it. */
    tone: { default: "", band: "tone-band", dark: "tone-dark" },
    /** Room above and below, inside the section's own colour. */
    space: { none: "", md: "py-10 md:py-14", lg: "py-16 md:py-24" },
  },
  defaultVariants: { tone: "default", space: "none" },
})

type SectionProps = ComponentProps<"section"> & VariantProps<typeof sectionVariants>

/**
 * A block of the page with its own background. Put the content in a `container` inside it,
 * or let photos run full width.
 *
 * ```tsx
 * <Section tone="band" space="lg">
 *   <div className="container">…</div>
 * </Section>
 * ```
 */
export function Section({ tone, space, className, ...props }: SectionProps) {
  return (
    <section
      data-header-tone={tone === "dark" ? "dark" : undefined}
      className={cn(sectionVariants({ tone, space }), className)}
      {...props}
    />
  )
}

export { sectionVariants }

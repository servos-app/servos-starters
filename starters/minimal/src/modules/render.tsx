import type { ComponentType } from "react"

import { Section } from "@/components/ui/section"
import { cn } from "@/lib/utils"

import { moduleComponents } from "./index"
import type { ModuleData } from "./types"

/**
 * Draws a page's modules in order, with one vertical rhythm between them.
 * A hero at the top sits flush under the header; anything else gets space above it.
 * A facts band right after a hero joins the hero with no space between them.
 * A module set to a dark background gets a black band with room above and below.
 *
 * As a page's body it adds the space above the footer (`page-end`). `embedded` drops the space
 * above and below, for modules inside another page, such as an offering page.
 */
export function Modules({
  modules,
  embedded = false,
}: {
  modules: ModuleData[] | null | undefined
  embedded?: boolean
}) {
  if (!modules?.length) return null

  return (
    <div
      className={cn(
        "flex flex-col gap-y-20 md:gap-y-28",
        !embedded && "page-end",
        !embedded && modules[0]?._type !== "module.hero" && "pt-12 md:pt-20",
      )}
    >
      {modules.map((module, index) => {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- `moduleComponents` pairs each _type with its own props, but TypeScript cannot follow that pairing through a lookup.
        const Component = moduleComponents[module._type] as ComponentType<ModuleData & { index: number }>
        const drawn = <Component key={module._key} {...module} index={index} />
        // Modules with a "Background" choice can sit on black.
        if (module._type === "module.features" && modules[index - 1]?._type === "module.hero") {
          return (
            <div key={module._key} className="-mt-20 md:-mt-28">
              {drawn}
            </div>
          )
        }
        if (module._type !== "module.hero" && "tone" in module && module.tone === "dark") {
          return (
            <Section key={module._key} tone="dark" className="py-20 md:py-28">
              {drawn}
            </Section>
          )
        }
        return drawn
      })}
    </div>
  )
}

/** True when the page opens with a hero, which then carries the page's <h1>. */
export function startsWithHero(modules: ModuleData[] | null | undefined) {
  return modules?.[0]?._type === "module.hero"
}

import { Section } from "@/components/ui/section"

import type { ModuleProps } from "../types"

/** Short facts side by side in a grey band, with thin lines between them. */
export function Features({ items }: ModuleProps<"module.features">) {
  if (!items?.length) return null
  return (
    <Section tone="band">
      <ul className="container grid py-10 md:auto-cols-fr md:grid-flow-col md:py-14">
        {items.map((item) => (
          <li
            key={item._key}
            className="border-border py-5 not-first:border-t md:py-2 md:not-first:border-t-0 md:not-first:border-l md:not-first:pl-grid md:not-last:pr-grid"
          >
            <p className="text-heading">{item.title}</p>
            {item.text && <p className="mt-4 max-w-[40ch] text-small">{item.text}</p>}
          </li>
        ))}
      </ul>
    </Section>
  )
}

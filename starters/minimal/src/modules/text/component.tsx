import { RichText } from "@/components/site/rich-text"
import { cn } from "@/lib/utils"

import type { ModuleProps } from "../types"

/** With a heading: the heading on the left, the text on the right. Without one: the text alone. */
export function Text({ heading, content, align }: ModuleProps<"module.text">) {
  if (heading) {
    return (
      <section className="split container gap-y-8">
        <h2 className="text-title text-balance">{heading}</h2>
        <RichText value={content} className="max-w-[56ch]" />
      </section>
    )
  }

  return (
    <section className="container">
      <RichText value={content} className={cn("max-w-[56ch]", align === "center" && "mx-auto text-center")} />
    </section>
  )
}

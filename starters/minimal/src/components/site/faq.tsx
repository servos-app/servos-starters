import type { ReactNode } from "react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export interface FaqItem {
  key: string
  question: string
  answer: ReactNode
}

/**
 * The heading on the left, the questions in one list on the right. A question opens to show its answer.
 * The heading sticks below the header while a long list scrolls. On a phone the heading sits on top.
 */
export function Faq({ title, items }: { title: string; items: FaqItem[] }) {
  if (items.length === 0) return null

  return (
    <section className="split container items-start gap-y-8">
      {title && <h2 className="text-title text-balance md:sticky-below-header">{title}</h2>}
      <Accordion type="multiple" className="border-t border-foreground/60 md:col-start-2">
        {items.map((item) => (
          <AccordionItem key={item.key} value={item.key}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}

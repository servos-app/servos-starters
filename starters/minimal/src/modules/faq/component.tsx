import { Faq as FaqList } from "@/components/site/faq"

import type { ModuleProps } from "../types"

/** The heading on the left, the questions in one list on the right. */
export function Faq({ heading, items }: ModuleProps<"module.faq">) {
  const rows = (items ?? [])
    .filter((item) => item.question && item.answer)
    .map((item) => ({ key: item._key, question: item.question ?? "", answer: item.answer ?? "" }))
  return <FaqList title={heading ?? ""} items={rows} />
}

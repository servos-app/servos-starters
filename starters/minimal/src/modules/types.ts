import type { PAGE_QUERY_RESULT } from "@/sanity/types"

/** One module as the page query returns it. The union of every module type. */
export type ModuleData = NonNullable<NonNullable<PAGE_QUERY_RESULT>["modules"]>[number]

export type ModuleType = ModuleData["_type"]

/** The props a module component gets: its own data, plus its position on the page. */
export type ModuleProps<T extends ModuleType> = Extract<ModuleData, { _type: T }> & {
  index: number
}

export type ImageData = NonNullable<ModuleProps<"module.hero">["image"]>
export type LinkData = NonNullable<ModuleProps<"module.hero">["links"]>[number]
export type RichTextData = NonNullable<ModuleProps<"module.text">["content"]>

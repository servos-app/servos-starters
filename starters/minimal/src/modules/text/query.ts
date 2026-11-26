import { RICH_TEXT } from "@/sanity/fragments"

export const textQuery = /* groq */ `
  heading,
  content[]{ ${RICH_TEXT} },
  align,
  tone
`

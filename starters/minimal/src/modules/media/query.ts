import { IMAGE } from "@/sanity/fragments"

export const mediaQuery = /* groq */ `
  image ${IMAGE},
  caption,
  aspect,
  width
`

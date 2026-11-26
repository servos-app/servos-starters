import { IMAGE, LINK } from "@/sanity/fragments"

export const heroQuery = /* groq */ `
  eyebrow,
  heading,
  text,
  image ${IMAGE},
  links[]{ ${LINK} },
  tone
`

import { IMAGE, LINK } from "@/sanity/fragments"

export const bannerQuery = /* groq */ `
  image ${IMAGE},
  heading,
  text,
  links[]{ ${LINK} }
`

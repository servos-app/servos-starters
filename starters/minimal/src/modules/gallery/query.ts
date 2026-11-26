import { IMAGE, LINK } from "@/sanity/fragments"

export const galleryQuery = /* groq */ `
  heading,
  links[]{ ${LINK} },
  images[]{ _key, ...${IMAGE} }
`

import { IMAGE, LINK, RICH_TEXT } from "@/sanity/fragments"

export const mediaTextQuery = /* groq */ `
  heading,
  image ${IMAGE},
  content[]{ ${RICH_TEXT} },
  links[]{ ${LINK} },
  imageSide
`

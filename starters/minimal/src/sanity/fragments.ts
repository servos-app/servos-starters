/**
 * GROQ pieces shared by queries and module queries.
 * Keep them as plain string constants: typegen reads them through `${…}`.
 */

/** An image with what the site needs to size it and show a blurred placeholder. */
export const IMAGE = /* groq */ `{
  asset,
  hotspot,
  crop,
  alt,
  "lqip": asset->metadata.lqip,
  "aspectRatio": asset->metadata.dimensions.aspectRatio
}`

/** Where a link goes. `resolveHref` in `src/sanity/lib/links.ts` turns it into a path. */
export const LINK_TARGET = /* groq */ `
  kind,
  url,
  booking{ section, id },
  "page": page->{ _type, language, "slug": slug.current }
`

export const LINK = /* groq */ `
  _key,
  label,
  ${LINK_TARGET}
`

export const RICH_TEXT = /* groq */ `
  ...,
  markDefs[]{
    ...,
    _type == "inlineLink" => { ${LINK_TARGET} }
  }
`

export const SEO = /* groq */ `{
  title,
  description,
  image
}`

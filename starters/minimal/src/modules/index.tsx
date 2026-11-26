/**
 * The site's list of modules: what to fetch for each one, and which component draws it.
 * Register a new module here and in `src/modules/studio.ts`.
 *
 * `moduleComponents` must have a component for every module type Studio knows,
 * or typecheck fails after `npm run typegen`.
 */
import type { ComponentType } from "react"

import { Banner } from "./banner/component"
import { bannerQuery } from "./banner/query"
import { Booking } from "./booking/component"
import { bookingQuery } from "./booking/query"
import { Faq } from "./faq/component"
import { faqQuery } from "./faq/query"
import { Features } from "./features/component"
import { featuresQuery } from "./features/query"
import { Gallery } from "./gallery/component"
import { galleryQuery } from "./gallery/query"
import { Hero } from "./hero/component"
import { heroQuery } from "./hero/query"
import { MediaText } from "./media-text/component"
import { mediaTextQuery } from "./media-text/query"
import { Media } from "./media/component"
import { mediaQuery } from "./media/query"
import { Offerings } from "./offerings/component"
import { offeringsQuery } from "./offerings/query"
import { StaySearch } from "./stay-search/component"
import { staySearchQuery } from "./stay-search/query"
import { Text } from "./text/component"
import { textQuery } from "./text/query"
import type { ModuleProps, ModuleType } from "./types"

export const MODULES = /* groq */ `
  _key,
  _type,
  _type == "module.hero" => { ${heroQuery} },
  _type == "module.text" => { ${textQuery} },
  _type == "module.media" => { ${mediaQuery} },
  _type == "module.mediaText" => { ${mediaTextQuery} },
  _type == "module.offerings" => { ${offeringsQuery} },
  _type == "module.booking" => { ${bookingQuery} },
  _type == "module.features" => { ${featuresQuery} },
  _type == "module.banner" => { ${bannerQuery} },
  _type == "module.gallery" => { ${galleryQuery} },
  _type == "module.staySearch" => { ${staySearchQuery} },
  _type == "module.faq" => { ${faqQuery} }
`

export const moduleComponents: { [T in ModuleType]: ComponentType<ModuleProps<T>> } = {
  "module.hero": Hero,
  "module.text": Text,
  "module.media": Media,
  "module.mediaText": MediaText,
  "module.offerings": Offerings,
  "module.booking": Booking,
  "module.features": Features,
  "module.banner": Banner,
  "module.gallery": Gallery,
  "module.staySearch": StaySearch,
  "module.faq": Faq,
}

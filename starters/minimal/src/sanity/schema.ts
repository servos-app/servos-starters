import { moduleSchemas } from "../modules/studio"
import { offering } from "./documents/offering"
import { page } from "./documents/page"
import { link } from "./objects/link"
import { media } from "./objects/media"
import { modules } from "./objects/modules"
import { richText } from "./objects/rich-text"
import { seo } from "./objects/seo"
import { servosOffering } from "./objects/servos-offering"
import { home } from "./singletons/home"
import { navigation } from "./singletons/navigation"
import { settings } from "./singletons/settings"

/** Documents with one copy per language and a fixed id `<type>-<language>`. */
export const LOCALIZED_SINGLETONS = ["home", "navigation"] as const

/** Documents with one copy for the whole site, id = type name. */
export const SINGLETONS = ["settings"] as const

/** Documents translated with the document-internationalization plugin. */
export const TRANSLATED_DOCUMENTS = ["page", "offering"] as const

export const schemaTypes = [
  // Documents
  home,
  page,
  offering,
  navigation,
  settings,
  // Objects
  link,
  media,
  richText,
  seo,
  servosOffering,
  modules,
  // Modules
  ...moduleSchemas,
]

import { defineQuery } from "groq"

import { MODULES } from "@/modules"

import { IMAGE, LINK, SEO } from "./fragments"

/** Header, footer and site-wide settings for one language. Loaded once by the `$locale` layout. */
export const LAYOUT_QUERY = defineQuery(`{
  "now": now(),
  "settings": *[_id == "settings"][0]{
    siteName,
    logo ${IMAGE},
    social[]{ _key, label, url }
  },
  "navigation": *[_id == "navigation-" + $locale][0]{
    header[]{ ${LINK} },
    footer[]{ ${LINK} },
    footerText
  },
  "home": *[_id == "home-" + $locale][0]{
    title,
    seo ${SEO}
  }
}`)

export const HOME_QUERY = defineQuery(`*[_id == "home-" + $locale][0]{
  _id,
  title,
  seo ${SEO},
  modules[]{ ${MODULES} }
}`)

export const PAGE_QUERY = defineQuery(`*[_type == "page" && language == $locale && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  seo ${SEO},
  modules[]{ ${MODULES} },
  "translations": *[_type == "translation.metadata" && references(^._id)][0].translations[].value->{
    language,
    "slug": slug.current
  }
}`)

/**
 * Editorial content for one SERVOS offering in one language. The `offering` documents come
 * from the SERVOS sync. Names, prices and availability stay in SERVOS; empty fields fall back to it.
 */
export const OFFERING_QUERY = defineQuery(`*[
  _type == "offering" &&
  servos.section == $section &&
  servos.id == $id &&
  language == $language &&
  servos.active != false
][0]{
  intro,
  amenities[]{ _key, text },
  photos[]{ _key, ...${IMAGE} },
  quote{ text, source },
  faq[]{ _key, question, answer },
  modules[]{ ${MODULES} },
  seo ${SEO}
}`)

export const SITEMAP_QUERY = defineQuery(`{
  "homes": *[_type == "home" && defined(language)]{ language, _updatedAt },
  "pages": *[_type == "page" && defined(language) && defined(slug.current)]{
    language,
    "slug": slug.current,
    _updatedAt,
    "translations": *[_type == "translation.metadata" && references(^._id)][0].translations[].value->{
      language,
      "slug": slug.current
    }
  }
}`)

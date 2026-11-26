/**
 * Studio's list of modules, in the order the "Add item" menu shows them.
 * Register a new module here and in `src/modules/index.tsx`.
 * `npm run check:modules` fails when a module folder is missing from either list.
 *
 * Only schemas live here, so the site never loads Studio code.
 */
import { bannerSchema } from "./banner/schema"
import { bookingSchema } from "./booking/schema"
import { faqSchema } from "./faq/schema"
import { featuresSchema } from "./features/schema"
import { gallerySchema } from "./gallery/schema"
import { heroSchema } from "./hero/schema"
import { mediaTextSchema } from "./media-text/schema"
import { mediaSchema } from "./media/schema"
import { offeringsSchema } from "./offerings/schema"
import { staySearchSchema } from "./stay-search/schema"
import { textSchema } from "./text/schema"

export const moduleSchemas = [
  heroSchema,
  textSchema,
  mediaTextSchema,
  featuresSchema,
  bannerSchema,
  mediaSchema,
  gallerySchema,
  offeringsSchema,
  faqSchema,
  staySearchSchema,
  bookingSchema,
]

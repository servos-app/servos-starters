import type { Locale } from "../config"
import { en, type Messages } from "./en"
import { nb } from "./nb"

/** One entry per language in `src/i18n/config.ts`. A missing language fails typecheck. */
export const messages: Record<Locale, Messages> = { nb, en }

export type { Messages }

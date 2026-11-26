import { documentInternationalization } from "@sanity/document-internationalization"
import { visionTool } from "@sanity/vision"
import { defineConfig, type Template } from "sanity"
import { structureTool } from "sanity/structure"

import { env } from "./src/config/env"
import { languages } from "./src/i18n/config"
import { apiVersion } from "./src/sanity/lib/api"
import { LOCALIZED_SINGLETONS, schemaTypes, SINGLETONS, TRANSLATED_DOCUMENTS } from "./src/sanity/schema"
import { structure } from "./src/sanity/structure"
import { offeringsSync } from "./src/sanity/sync/studio"

const singletonTypes = new Set<string>([...LOCALIZED_SINGLETONS, ...SINGLETONS])

/** `home-nb`, `navigation-en`…: a template per language that sets the document's language. */
const singletonTemplates: Template[] = LOCALIZED_SINGLETONS.flatMap((type) =>
  languages.map((language) => ({
    id: `${type}-${language.code}`,
    title: `${type} (${language.label})`,
    schemaType: type,
    value: { language: language.code },
  })),
)

const hiddenFromCreateMenu = new Set<string>([
  ...singletonTypes,
  ...singletonTemplates.map((template) => template.id),
  ...TRANSLATED_DOCUMENTS.flatMap((type) => [type, `${type}-parameterized`]),
])

/** Types the SERVOS sync creates (`src/sanity/sync/offerings.ts`). Editors fill them in, nothing more. */
const syncedTypes = new Set<string>(["offering"])

/** Every template for a synced type, including the translation plugin's `offering-nb`, `offering-en`… */
const syncedTemplates = new Set<string>(
  [...syncedTypes].flatMap((type) =>
    [type, `${type}-parameterized`].concat(languages.map((language) => `${type}-${language.code}`)),
  ),
)

export default defineConfig({
  name: "default",
  title: "Website",
  projectId: env.sanityProjectId ?? "missing",
  dataset: env.sanityDataset,

  plugins: [
    structureTool({ structure }),
    offeringsSync(),
    documentInternationalization({
      supportedLanguages: languages.map((language) => ({
        id: language.code,
        title: language.label,
      })),
      schemaTypes: [...TRANSLATED_DOCUMENTS],
      weakReferences: true,
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],

  schema: {
    types: schemaTypes,
    templates: (previous) => [...previous, ...singletonTemplates],
  },

  document: {
    // The "Create" menu offers pages per language only: no page without a language, no second Home.
    // Offerings come from the SERVOS sync, so nobody creates one by hand.
    newDocumentOptions: (previous, { creationContext }) =>
      previous.filter(
        (item) =>
          !syncedTemplates.has(item.templateId) &&
          (creationContext.type !== "global" || !hiddenFromCreateMenu.has(item.templateId)),
      ),
    // Singletons cannot be deleted or duplicated. Synced documents neither: the sync owns
    // their lifecycle (it would recreate an unpublished one right away).
    actions: (previous, { schemaType }) => {
      if (singletonTypes.has(schemaType)) {
        return previous.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
      }
      if (syncedTypes.has(schemaType)) {
        return previous.filter(({ action }) => !action || !["delete", "duplicate", "unpublish"].includes(action))
      }
      return previous
    },
  },
})

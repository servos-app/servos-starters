import { DocumentIcon } from "@sanity/icons/Document"
import { defineField, defineType, type SlugValidationContext } from "sanity"

import { languageField } from "../fields"

/** Paths the site uses for itself. A page cannot take these slugs. */
const RESERVED_SLUGS = new Set(["book", "setup"])

/** A slug only has to be unique within its own language: /nb/kontakt and /en/kontakt can both exist. */
async function isUniqueInLanguage(slug: string, context: SlugValidationContext) {
  const { document, getClient } = context
  if (!document) return true

  const id = document._id.replace(/^drafts\./, "")
  return getClient({ apiVersion: "2026-11-01" }).fetch<boolean>(
    `!defined(*[_type == "page" && language == $language && slug.current == $slug && !(_id in [$id, $draft])][0]._id)`,
    { language: document.language ?? null, slug, id, draft: `drafts.${id}` },
  )
}

export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  icon: DocumentIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "Search and sharing" },
  ],
  fields: [
    languageField,
    defineField({
      name: "title",
      type: "string",
      group: "content",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      type: "slug",
      group: "content",
      description: "The last part of the address, for example “about” in /en/about.",
      options: { source: "title", maxLength: 96, isUnique: isUniqueInLanguage },
      validation: (rule) =>
        rule
          .required()
          .custom((slug) =>
            slug?.current && RESERVED_SLUGS.has(slug.current)
              ? `“${slug.current}” is used by the site itself. Pick another slug.`
              : true,
          ),
    }),
    defineField({ name: "modules", type: "modules", group: "content" }),
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  preview: {
    select: { title: "title", slug: "slug.current", language: "language" },
    prepare({ title, slug, language }) {
      return {
        title: title ?? "Untitled page",
        subtitle: `/${language ?? "?"}/${slug ?? ""}`,
      }
    },
  },
})

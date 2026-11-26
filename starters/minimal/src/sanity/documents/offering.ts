import { TagIcon } from "@sanity/icons/Tag"
import { defineArrayMember, defineField, defineType } from "sanity"

import { bookingSectionTitles, isBookingSection } from "../../config/booking"
import { languageField } from "../fields"

/**
 * Editorial content for one SERVOS offering in one language.
 * The sync (`src/sanity/sync/offerings.ts`) creates these documents and keeps the `servos`
 * fields up to date. Editors fill in the rest. Names, prices and availability stay in SERVOS.
 */
export const offering = defineType({
  name: "offering",
  title: "Offering",
  type: "document",
  icon: TagIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "Search and sharing" },
    { name: "servos", title: "SERVOS" },
  ],
  fields: [
    languageField,
    defineField({
      name: "servos",
      title: "SERVOS",
      type: "object",
      group: "servos",
      readOnly: true,
      description: "Set by the sync from SERVOS. Change the offering in SERVOS.",
      fields: [
        defineField({ name: "section", type: "string" }),
        defineField({ name: "id", title: "ID", type: "string" }),
        defineField({ name: "name", type: "string" }),
        defineField({ name: "active", title: "In SERVOS", type: "boolean" }),
        defineField({ name: "syncedAt", title: "Last changed by the sync", type: "datetime" }),
      ],
    }),
    defineField({
      name: "intro",
      type: "text",
      rows: 3,
      group: "content",
      description: "Shown next to the title. Empty = the SERVOS short description.",
    }),
    defineField({
      name: "amenities",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          name: "amenity",
          type: "object",
          fields: [defineField({ name: "text", type: "string", validation: (rule) => rule.required() })],
          preview: { select: { title: "text" } },
        }),
      ],
    }),
    defineField({
      name: "photos",
      type: "array",
      group: "content",
      description: "Empty = the SERVOS photos.",
      of: [defineArrayMember({ type: "media" })],
      options: { layout: "grid" },
    }),
    defineField({
      name: "quote",
      type: "object",
      group: "content",
      fields: [defineField({ name: "text", type: "text", rows: 2 }), defineField({ name: "source", type: "string" })],
    }),
    defineField({
      name: "faq",
      title: "FAQ",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          name: "faqItem",
          title: "Question",
          type: "object",
          fields: [
            defineField({ name: "question", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "answer", type: "text", validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "question", subtitle: "answer" } },
        }),
      ],
    }),
    defineField({ name: "modules", type: "modules", group: "content" }),
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  preview: {
    select: {
      name: "servos.name",
      section: "servos.section",
      active: "servos.active",
      language: "language",
    },
    prepare({ name, section, active, language }) {
      const sectionTitle = isBookingSection(section) ? bookingSectionTitles[section] : (section ?? "?")
      return {
        title: name ?? "Unnamed offering",
        subtitle: [
          `${sectionTitle} · ${String(language ?? "?").toUpperCase()}`,
          active === false ? "removed from SERVOS" : null,
        ]
          .filter(Boolean)
          .join(" · "),
      }
    },
  },
})

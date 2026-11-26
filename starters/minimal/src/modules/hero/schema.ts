import { StarIcon } from "@sanity/icons/Star"
import { defineArrayMember, defineField, defineType } from "sanity"

import { toneField } from "../../sanity/fields"

export const heroSchema = defineType({
  name: "module.hero",
  title: "Hero",
  type: "object",
  icon: StarIcon,
  fields: [
    defineField({
      name: "eyebrow",
      title: "Small label",
      type: "string",
      description: "A short word above the heading, for example the page name.",
    }),
    defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "text",
      type: "text",
      rows: 4,
      description: "Short facts next to the heading. A blank line starts a new column.",
    }),
    defineField({ name: "image", type: "media" }),
    defineField({
      name: "links",
      title: "Buttons",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.max(2),
    }),
    toneField,
  ],
  preview: {
    select: { title: "heading", media: "image" },
    prepare: ({ title, media }) => ({ title, subtitle: "Hero", media }),
  },
})

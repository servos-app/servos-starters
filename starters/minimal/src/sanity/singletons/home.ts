import { HomeIcon } from "@sanity/icons/Home"
import { defineField, defineType } from "sanity"

import { languageField } from "../fields"

/** The front page. One per language, with the fixed id `home-<language>`. */
export const home = defineType({
  name: "home",
  title: "Home",
  type: "document",
  icon: HomeIcon,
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
      description: "Used in links to the front page and as the search title when SEO title is empty.",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "modules", type: "modules", group: "content" }),
    defineField({
      name: "seo",
      type: "seo",
      group: "seo",
      description: "Pages without their own description and share image use these.",
    }),
  ],
  preview: {
    select: { language: "language" },
    prepare: ({ language }) => ({ title: "Home", subtitle: language?.toUpperCase() }),
  },
})

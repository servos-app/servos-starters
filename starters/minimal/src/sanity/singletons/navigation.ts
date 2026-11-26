import { MenuIcon } from "@sanity/icons/Menu"
import { defineArrayMember, defineField, defineType } from "sanity"

import { languageField } from "../fields"

/** Header and footer links. One per language, with the fixed id `navigation-<language>`. */
export const navigation = defineType({
  name: "navigation",
  title: "Navigation",
  type: "document",
  icon: MenuIcon,
  fields: [
    languageField,
    defineField({
      name: "header",
      title: "Header links",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.max(6).warning("More than 6 links do not fit in the header."),
    }),
    defineField({
      name: "footer",
      title: "Footer links",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
    }),
    defineField({
      name: "footerText",
      title: "Footer text",
      type: "text",
      rows: 3,
      description: "For example the address and phone number.",
    }),
  ],
  preview: {
    select: { language: "language" },
    prepare: ({ language }) => ({ title: "Navigation", subtitle: language?.toUpperCase() }),
  },
})

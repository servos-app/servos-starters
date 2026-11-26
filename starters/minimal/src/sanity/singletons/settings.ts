import { CogIcon } from "@sanity/icons/Cog"
import { defineArrayMember, defineField, defineType } from "sanity"

/** Site settings that are the same in every language. One document, id `settings`. */
export const settings = defineType({
  name: "settings",
  title: "Settings",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({
      name: "siteName",
      title: "Site name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "logo",
      type: "image",
      description: "SVG or PNG. Without a logo, the header shows the site name.",
    }),
    defineField({
      name: "social",
      title: "Social links",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "socialLink",
          fields: [
            defineField({ name: "label", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "url", type: "url", validation: (rule) => rule.required() }),
          ],
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Settings" }) },
})

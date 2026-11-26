import { BulbOutlineIcon } from "@sanity/icons/BulbOutline"
import { defineArrayMember, defineField, defineType } from "sanity"

/** Two to four short facts in a grey band: "Design hotel", "In the old town", "Free city travel". */
export const featuresSchema = defineType({
  name: "module.features",
  title: "Facts",
  type: "object",
  icon: BulbOutlineIcon,
  fields: [
    defineField({
      name: "items",
      title: "Facts",
      type: "array",
      validation: (rule) => rule.min(2).max(4),
      of: [
        defineArrayMember({
          type: "object",
          name: "feature",
          fields: [
            defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", type: "text", rows: 2 }),
          ],
        }),
      ],
    }),
  ],
  preview: {
    select: { first: "items.0.title" },
    prepare: ({ first }) => ({ title: first || "Facts", subtitle: "Facts" }),
  },
})

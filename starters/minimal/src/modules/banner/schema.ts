import { ImageIcon } from "@sanity/icons/Image"
import { defineArrayMember, defineField, defineType } from "sanity"

/** A full-width photo with a heading, a short text and one button on top. */
export const bannerSchema = defineType({
  name: "module.banner",
  title: "Banner",
  type: "object",
  icon: ImageIcon,
  fields: [
    defineField({ name: "image", type: "media", validation: (rule) => rule.required() }),
    defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "text", type: "text", rows: 2 }),
    defineField({
      name: "links",
      title: "Button",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.max(1),
    }),
  ],
  preview: {
    select: { title: "heading", media: "image" },
    prepare: ({ title, media }) => ({ title: title || "Banner", subtitle: "Banner", media }),
  },
})

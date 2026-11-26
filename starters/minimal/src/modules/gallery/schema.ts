import { ImagesIcon } from "@sanity/icons/Images"
import { defineArrayMember, defineField, defineType } from "sanity"

/** A heading and a mosaic of photos: two small and one wide per row, mirrored on the next row. */
export const gallerySchema = defineType({
  name: "module.gallery",
  title: "Gallery",
  type: "object",
  icon: ImagesIcon,
  fields: [
    defineField({ name: "heading", type: "string" }),
    defineField({
      name: "links",
      title: "Button",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.max(1),
    }),
    defineField({
      name: "images",
      type: "array",
      of: [defineArrayMember({ type: "media" })],
      options: { layout: "grid" },
      validation: (rule) => rule.min(3),
    }),
  ],
  preview: {
    select: { title: "heading", media: "images.0" },
    prepare: ({ title, media }) => ({ title: title || "Gallery", subtitle: "Gallery", media }),
  },
})

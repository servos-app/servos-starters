import { ImageIcon } from "@sanity/icons/Image"
import { defineField, defineType } from "sanity"

export const mediaSchema = defineType({
  name: "module.media",
  title: "Image",
  type: "object",
  icon: ImageIcon,
  fields: [
    defineField({ name: "image", type: "media", validation: (rule) => rule.required() }),
    defineField({ name: "caption", type: "string" }),
    defineField({
      name: "aspect",
      title: "Shape",
      type: "string",
      initialValue: "auto",
      options: {
        list: [
          { title: "As uploaded", value: "auto" },
          { title: "Wide (16:9)", value: "16/9" },
          { title: "Landscape (4:3)", value: "4/3" },
          { title: "Square", value: "1/1" },
          { title: "Portrait (3:4)", value: "3/4" },
        ],
      },
    }),
    defineField({
      name: "width",
      type: "string",
      initialValue: "container",
      options: {
        layout: "radio",
        direction: "horizontal",
        list: [
          { title: "Page width", value: "container" },
          { title: "Full width", value: "full" },
        ],
      },
    }),
  ],
  preview: {
    select: { caption: "caption", alt: "image.alt", media: "image" },
    prepare: ({ caption, alt, media }) => ({ title: caption || alt || "Image", subtitle: "Image", media }),
  },
})

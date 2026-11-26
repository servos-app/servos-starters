import { SplitVerticalIcon } from "@sanity/icons/SplitVertical"
import { defineArrayMember, defineField, defineType } from "sanity"

import { firstBlockText } from "../../sanity/lib/preview"

export const mediaTextSchema = defineType({
  name: "module.mediaText",
  title: "Image and text",
  type: "object",
  icon: SplitVerticalIcon,
  fields: [
    defineField({ name: "heading", type: "string" }),
    defineField({ name: "image", type: "media", validation: (rule) => rule.required() }),
    defineField({ name: "content", type: "richText" }),
    defineField({
      name: "links",
      title: "Buttons",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.max(2),
    }),
    defineField({
      name: "imageSide",
      title: "Image side",
      type: "string",
      initialValue: "end",
      options: {
        layout: "radio",
        direction: "horizontal",
        list: [
          { title: "Left", value: "start" },
          { title: "Right", value: "end" },
        ],
      },
    }),
  ],
  preview: {
    select: { heading: "heading", blocks: "content", media: "image" },
    prepare({ heading, blocks, media }) {
      return {
        title: heading || firstBlockText(blocks) || "Image and text",
        subtitle: "Image and text",
        media,
      }
    },
  },
})

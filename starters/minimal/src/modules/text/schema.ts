import { TextIcon } from "@sanity/icons/Text"
import { defineField, defineType } from "sanity"

import { toneField } from "../../sanity/fields"
import { firstBlockText } from "../../sanity/lib/preview"

export const textSchema = defineType({
  name: "module.text",
  title: "Text",
  type: "object",
  icon: TextIcon,
  fields: [
    defineField({
      name: "heading",
      type: "string",
      description: "Optional. With a heading, the text sits beside it in two columns.",
    }),
    defineField({ name: "content", type: "richText", validation: (rule) => rule.required() }),
    defineField({
      name: "align",
      type: "string",
      initialValue: "start",
      options: {
        layout: "radio",
        direction: "horizontal",
        list: [
          { title: "Left", value: "start" },
          { title: "Centre", value: "center" },
        ],
      },
      hidden: ({ parent }: { parent?: { heading?: string } }) => Boolean(parent?.heading),
    }),
    toneField,
  ],
  preview: {
    select: { heading: "heading", blocks: "content" },
    prepare({ heading, blocks }) {
      return { title: heading || firstBlockText(blocks) || "Text", subtitle: "Text" }
    },
  },
})

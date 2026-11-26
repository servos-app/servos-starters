import { defineArrayMember, defineType } from "sanity"

import { linkTargetFields } from "./link"

export const richText = defineType({
  name: "richText",
  title: "Text",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Heading", value: "h2" },
        { title: "Subheading", value: "h3" },
        { title: "Quote", value: "blockquote" },
      ],
      lists: [
        { title: "Bullets", value: "bullet" },
        { title: "Numbers", value: "number" },
      ],
      marks: {
        decorators: [{ title: "Italic", value: "em" }],
        annotations: [
          defineArrayMember({
            name: "inlineLink",
            title: "Link",
            type: "object",
            fields: linkTargetFields,
          }),
        ],
      },
    }),
  ],
})

import { HelpCircleIcon } from "@sanity/icons/HelpCircle"
import { defineArrayMember, defineField, defineType } from "sanity"

/** Questions and answers in two columns. Each answer opens under its question. */
export const faqSchema = defineType({
  name: "module.faq",
  title: "Questions",
  type: "object",
  icon: HelpCircleIcon,
  fields: [
    defineField({ name: "heading", type: "string" }),
    defineField({
      name: "items",
      title: "Questions",
      type: "array",
      validation: (rule) => rule.min(1),
      of: [
        defineArrayMember({
          type: "object",
          name: "question",
          fields: [
            defineField({ name: "question", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "answer", type: "text", rows: 3, validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "question", subtitle: "answer" } },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "heading", first: "items.0.question" },
    prepare: ({ title, first }) => ({ title: title || first || "Questions", subtitle: "Questions" }),
  },
})

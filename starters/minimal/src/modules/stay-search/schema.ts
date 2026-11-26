import { CalendarIcon } from "@sanity/icons/Calendar"
import { defineField, defineType } from "sanity"

/** "Book now": a heading, a short text and the SERVOS date and guest search for stays. */
export const staySearchSchema = defineType({
  name: "module.staySearch",
  title: "Stay search",
  type: "object",
  icon: CalendarIcon,
  fields: [defineField({ name: "heading", type: "string" }), defineField({ name: "text", type: "text", rows: 2 })],
  preview: {
    select: { title: "heading" },
    prepare: ({ title }) => ({ title: title || "Stay search", subtitle: "Stay search" }),
  },
})

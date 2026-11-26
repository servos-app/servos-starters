import { CalendarIcon } from "@sanity/icons/Calendar"
import { defineField, defineType } from "sanity"

export const bookingSchema = defineType({
  name: "module.booking",
  title: "Booking",
  type: "object",
  icon: CalendarIcon,
  description: "Book one offering on this page: dates, guests or tickets, price and add to cart.",
  fields: [
    defineField({ name: "heading", type: "string" }),
    defineField({ name: "text", type: "text", rows: 3 }),
    defineField({
      name: "offering",
      type: "servosOffering",
      validation: (rule) =>
        rule.custom((value: { id?: string } | undefined) => (value?.id ? true : "Pick the offering to book")),
    }),
  ],
  preview: {
    select: { heading: "heading", section: "offering.section" },
    prepare: ({ heading, section }) => ({ title: heading || "Booking", subtitle: `Booking: ${section ?? ""}` }),
  },
})

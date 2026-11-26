import { ThLargeIcon } from "@sanity/icons/ThLarge"
import { defineArrayMember, defineField, defineType } from "sanity"

import { bookingSections, bookingSectionTitles, isBookingSection } from "../../config/booking"
import { toneField } from "../../sanity/fields"
import { OfferingPicker } from "../../sanity/inputs/offering-picker"

export const offeringsSchema = defineType({
  name: "module.offerings",
  title: "Offerings",
  type: "object",
  icon: ThLargeIcon,
  description: "A grid of SERVOS offerings with prices. Names, photos and prices come from SERVOS.",
  fields: [
    defineField({ name: "heading", type: "string" }),
    defineField({
      name: "section",
      type: "string",
      options: {
        list: bookingSections.map((section) => ({
          title: bookingSectionTitles[section],
          value: section,
        })),
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "pick",
      title: "Show only these",
      type: "array",
      description: "Leave empty to show the first offerings in the section.",
      of: [defineArrayMember({ type: "string", components: { input: OfferingPicker } })],
    }),
    defineField({
      name: "limit",
      title: "How many",
      type: "number",
      initialValue: 6,
      hidden: ({ parent }: { parent?: { pick?: unknown[] } }) => Boolean(parent?.pick?.length),
      validation: (rule) => rule.min(1).max(12).integer(),
    }),
    toneField,
  ],
  preview: {
    select: { heading: "heading", section: "section" },
    prepare: ({ heading, section }) => ({
      title: heading || (isBookingSection(section) ? bookingSectionTitles[section] : "Offerings"),
      subtitle: "Offerings",
    }),
  },
})

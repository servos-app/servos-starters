import { CalendarIcon } from "@sanity/icons/Calendar"
import { defineField, defineType } from "sanity"

import { bookingSections, bookingSectionTitles } from "../../config/booking"
import { OfferingPicker } from "../inputs/offering-picker"

/**
 * A pointer into the SERVOS catalog. SERVOS owns names, photos, prices and availability.
 * Sanity stores only the section and the SERVOS id.
 */
export const servosOffering = defineType({
  name: "servosOffering",
  title: "SERVOS offering",
  type: "object",
  icon: CalendarIcon,
  fields: [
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
      name: "id",
      title: "Offering",
      type: "string",
      components: { input: OfferingPicker },
    }),
  ],
})

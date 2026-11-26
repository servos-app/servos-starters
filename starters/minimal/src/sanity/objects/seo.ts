import { SearchIcon } from "@sanity/icons/Search"
import { defineField, defineType } from "sanity"

export const seo = defineType({
  name: "seo",
  title: "Search and sharing",
  type: "object",
  icon: SearchIcon,
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "title",
      type: "string",
      description: "Shown in search results and browser tabs. Leave empty to use the page title.",
      validation: (rule) => rule.max(60).warning("Search engines cut titles after about 60 characters."),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(160).warning("Search engines cut descriptions after about 160 characters."),
    }),
    defineField({
      name: "image",
      title: "Share image",
      type: "image",
      description: "Shown when the page is shared. 1200 × 630 px works everywhere.",
    }),
  ],
})

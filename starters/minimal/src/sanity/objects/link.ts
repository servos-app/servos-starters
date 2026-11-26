import { LinkIcon } from "@sanity/icons/Link"
import { defineField, defineType } from "sanity"

import { bookingSectionTitles, isBookingSection } from "../../config/booking"

/** The `kind` field of the link that holds this field. */
function kindOf(parent: unknown) {
  return typeof parent === "object" && parent !== null && "kind" in parent ? parent.kind : undefined
}

const requiredFor = (kind: string, message: string) => (value: unknown, context: { parent?: unknown }) =>
  kindOf(context.parent) === kind && !value ? message : true

/**
 * Where a link goes. Used by the `link` type and by links inside rich text.
 * One link type for every target, so editors learn one thing.
 */
export const linkTargetFields = [
  defineField({
    name: "kind",
    title: "Goes to",
    type: "string",
    initialValue: "page",
    options: {
      layout: "radio",
      direction: "horizontal",
      list: [
        { title: "Page on this site", value: "page" },
        { title: "Booking", value: "booking" },
        { title: "Other website", value: "url" },
      ],
    },
    validation: (rule) => rule.required(),
  }),
  defineField({
    name: "page",
    type: "reference",
    to: [{ type: "home" }, { type: "page" }],
    hidden: ({ parent }) => kindOf(parent) !== "page",
    options: {
      disableNew: true,
      // Only pages in the same language as the document being edited.
      filter: ({ document }) =>
        document.language ? { filter: "language == $language", params: { language: document.language } } : {},
    },
    validation: (rule) => rule.custom(requiredFor("page", "Pick a page")),
  }),
  defineField({
    name: "booking",
    type: "servosOffering",
    hidden: ({ parent }) => kindOf(parent) !== "booking",
  }),
  defineField({
    name: "url",
    title: "Address",
    type: "url",
    hidden: ({ parent }) => kindOf(parent) !== "url",
    validation: (rule) =>
      rule.uri({ scheme: ["http", "https", "mailto", "tel"] }).custom(requiredFor("url", "Add an address")),
  }),
]

export const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  icon: LinkIcon,
  fields: [defineField({ name: "label", type: "string", validation: (rule) => rule.required() }), ...linkTargetFields],
  preview: {
    select: {
      title: "label",
      kind: "kind",
      page: "page.title",
      pageSlug: "page.slug.current",
      url: "url",
      section: "booking.section",
    },
    prepare({ title, kind, page, pageSlug, url, section }) {
      const subtitle =
        kind === "url"
          ? url
          : kind === "booking"
            ? `Booking: ${isBookingSection(section) ? bookingSectionTitles[section] : "all"}`
            : (page ?? (pageSlug ? `/${pageSlug}` : "Front page"))
      return { title, subtitle }
    },
  },
})

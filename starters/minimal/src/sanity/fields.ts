import { defineField } from "sanity"

/**
 * The language of a document. Studio sets it: the translation menu sets it on pages,
 * and the language templates set it on Home and Navigation. Editors never type it.
 */
export const languageField = defineField({
  name: "language",
  type: "string",
  readOnly: true,
  hidden: true,
})

/** Light (the page colour) or dark (a black section). Modules that offer it add this field. */
export const toneField = defineField({
  name: "tone",
  title: "Background",
  type: "string",
  initialValue: "light",
  options: {
    layout: "radio",
    direction: "horizontal",
    list: [
      { title: "Light", value: "light" },
      { title: "Dark", value: "dark" },
    ],
  },
})

import { ImageIcon } from "@sanity/icons/Image"
import { defineField, defineType } from "sanity"

export const media = defineType({
  name: "media",
  title: "Image",
  type: "image",
  icon: ImageIcon,
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description:
        "Say what the image shows, for people who cannot see it. Leave empty if the image is only decoration.",
    }),
  ],
})

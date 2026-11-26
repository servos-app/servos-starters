import { createCn } from "cn/config"

/**
 * Joins class names and drops the ones a later class overrides (tailwind-merge rules).
 * The type roles from theme.css are registered as font sizes, so `text-small` and a text
 * colour like `text-muted-foreground` can sit in the same call. `rounded-button` is a radius.
 * Add new roles and tokens here too.
 */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["display", "title", "heading", "subtitle", "body", "small", "micro"] }],
      rounded: [{ rounded: ["button"] }],
    },
  },
})

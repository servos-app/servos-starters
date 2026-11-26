import { defineArrayMember, defineType } from "sanity"

import { moduleSchemas } from "../../modules/studio"

/** The module list on Home and every page. It holds every module in `src/modules/studio.ts`. */
export const modules = defineType({
  name: "modules",
  title: "Modules",
  type: "array",
  of: moduleSchemas.map((schema) => defineArrayMember({ type: schema.name })),
  options: {
    insertMenu: { filter: true, views: [{ name: "list" }] },
  },
})

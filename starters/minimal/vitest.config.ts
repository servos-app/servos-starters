import { defineConfig } from "vitest/config"

/**
 * Unit tests: `npm test`. Tests sit next to the file they test, as `<name>.test.ts`.
 * They run in Node without the TanStack Start plugin, so test plain functions, not routes.
 */
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    environment: "node",
  },
})

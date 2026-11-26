import { fileURLToPath } from "node:url"
import { defineCliConfig } from "sanity/cli"
import { loadEnv } from "vite"

const env = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "PUBLIC_")

export default defineCliConfig({
  api: {
    projectId: env.PUBLIC_SANITY_PROJECT_ID || "missing",
    dataset: env.PUBLIC_SANITY_DATASET || "production",
  },
  // Studio and the site read the same PUBLIC_ variables from .env.local.
  vite: (config) => ({
    ...config,
    envPrefix: ["SANITY_STUDIO_", "PUBLIC_"],
    resolve: {
      ...config.resolve,
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  }),
  typegen: {
    path: "./src/**/*.{ts,tsx}",
    schema: ".sanity/schema.json",
    generates: "./src/sanity/types.ts",
    overloadClientMethods: true,
  },
  autoUpdates: true,
})

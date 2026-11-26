import { createClient } from "@sanity/client"

import { env } from "@/config/env"

import { apiVersion } from "./api"

/**
 * Reads published content from the Sanity CDN. It runs on the server and in the browser,
 * so route loaders can call it directly. No token: the dataset must be public.
 *
 * Queries defined with `defineQuery` get typed results (see `src/sanity/types.ts`).
 */
export const client = createClient({
  projectId: env.sanityProjectId ?? "missing",
  dataset: env.sanityDataset,
  apiVersion,
  useCdn: true,
  perspective: "published",
})

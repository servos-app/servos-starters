import { createClient } from "@servos/react/server"

import { env } from "../config/env"

/**
 * The SERVOS Storefront API client for code outside React:
 * route loaders, the sitemap and the Studio offering picker.
 * React components get the same client from `ServosProvider`.
 */
export const servos = createClient({
  apiKey: env.servosApiKey ?? "",
  baseUrl: env.servosBaseUrl,
})

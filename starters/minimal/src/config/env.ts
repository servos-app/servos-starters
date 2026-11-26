/**
 * The only file that reads environment variables.
 * Every value here is public: it ends up in the browser bundle and in Studio.
 */
function read(name: string): string | undefined {
  const fromVite = (import.meta as { env?: Record<string, string | undefined> }).env?.[name]
  const fromNode = typeof process === "undefined" ? undefined : process.env[name]
  return (fromVite ?? fromNode) || undefined
}

export const env = {
  sanityProjectId: read("PUBLIC_SANITY_PROJECT_ID"),
  sanityDataset: read("PUBLIC_SANITY_DATASET") ?? "production",
  servosApiKey: read("PUBLIC_SERVOS_API_KEY"),
  servosBaseUrl: read("PUBLIC_SERVOS_BASE_URL"),
  siteUrl: (read("PUBLIC_SITE_URL") ?? "http://localhost:3000").replace(/\/$/, ""),
}

/** Variables the site cannot run without. `/setup` lists the ones that are missing. */
export const missingEnv = [
  !env.sanityProjectId && "PUBLIC_SANITY_PROJECT_ID",
  !env.servosApiKey && "PUBLIC_SERVOS_API_KEY",
].filter((name): name is string => Boolean(name))

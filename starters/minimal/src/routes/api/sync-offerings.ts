import { createClient } from "@sanity/client"
import { createFileRoute } from "@tanstack/react-router"

import { env } from "@/config/env"
import { serverEnv } from "@/config/server-env"
import { languages } from "@/i18n/config"
import { servos } from "@/lib/servos-client"
import { apiVersion } from "@/sanity/lib/api"
import { syncOfferings } from "@/sanity/sync/offerings"

/**
 * Runs the SERVOS → Sanity offerings sync. SERVOS has no catalog webhooks, so point a timer
 * at this route, for example every 15 minutes:
 *
 *   curl -X POST -H "Authorization: Bearer $SYNC_SECRET" https://example.com/api/sync-offerings
 *
 * Needs SYNC_SECRET and SANITY_WRITE_TOKEN on the server (see `.env.example`).
 */
export const Route = createFileRoute("/api/sync-offerings")({
  server: {
    handlers: {
      GET: ({ request }) => handle(request),
      POST: ({ request }) => handle(request),
    },
  },
})

async function handle(request: Request) {
  const { syncSecret, sanityWriteToken } = serverEnv()
  if (!syncSecret || !sanityWriteToken || !env.sanityProjectId || !env.servosApiKey) {
    return json(
      {
        error:
          "The offerings sync is not configured. Set SYNC_SECRET, SANITY_WRITE_TOKEN, PUBLIC_SANITY_PROJECT_ID and PUBLIC_SERVOS_API_KEY.",
      },
      503,
    )
  }

  const given = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1]
  if (!given || !sameSecret(given, syncSecret)) return json({ error: "Unauthorized" }, 401)

  const sanity = createClient({
    projectId: env.sanityProjectId,
    dataset: env.sanityDataset,
    apiVersion,
    token: sanityWriteToken,
    useCdn: false,
  })

  try {
    const summary = await syncOfferings({
      sanity,
      servos,
      languages: languages.map((language) => language.code),
    })
    return json(summary, 200)
  } catch (error) {
    console.error("Offerings sync failed.", error)
    return json({ error: error instanceof Error ? error.message : String(error) }, 502)
  }
}

function json(body: unknown, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } })
}

/** Compares in constant time, so the response time does not give the secret away. */
function sameSecret(given: string, expected: string) {
  if (given.length !== expected.length) return false
  let difference = 0
  for (let index = 0; index < expected.length; index++) {
    difference |= given.charCodeAt(index) ^ expected.charCodeAt(index)
  }
  return difference === 0
}

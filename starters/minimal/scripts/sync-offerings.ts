/**
 * Syncs the SERVOS catalog into Sanity once: one `offering` document per offering and language.
 * Safe to run again: a second run right after the first changes nothing.
 *
 * Run: npm run sync  (log in first with `npx sanity login`)
 * Studio runs the same sync when it opens, and `/api/sync-offerings` runs it from a timer.
 */
import { getCliClient } from "sanity/cli"

import { env } from "../src/config/env"
import { languages } from "../src/i18n/config"
import { servos } from "../src/lib/servos-client"
import { apiVersion } from "../src/sanity/lib/api"
import { syncOfferings } from "../src/sanity/sync/offerings"

if (!env.servosApiKey) {
  console.error("PUBLIC_SERVOS_API_KEY is missing in .env.local. Nothing to sync.")
  process.exit(1)
}

const client = getCliClient({ apiVersion })

const summary = await syncOfferings({
  sanity: client,
  servos,
  languages: languages.map((language) => language.code),
})

const { projectId, dataset } = client.config()
console.log(
  [
    `Synced offerings into ${projectId}/${dataset}:`,
    `  created      ${summary.created}`,
    `  updated      ${summary.updated}`,
    `  deactivated  ${summary.deactivated}`,
    `  total        ${summary.total} active documents`,
    `  translations ${summary.translations} metadata created or repaired`,
  ].join("\n"),
)
for (const failure of summary.failedSections) {
  console.warn(`  skipped ${failure.section}: ${failure.message}`)
}
if (summary.failedSections.length > 0) process.exitCode = 1

import type { SanityClient } from "@sanity/client"
import { useToast } from "@sanity/ui/toast"
import { useEffect } from "react"
import { definePlugin, useClient, type LayoutProps } from "sanity"

import { env } from "../../config/env"
import { languages } from "../../i18n/config"
import { servos } from "../../lib/servos-client"
import { apiVersion } from "../lib/api"
import { syncOfferings, type SyncSummary } from "./offerings"

/** Studio syncs at most this often per browser tab. */
const INTERVAL_MS = 10 * 60 * 1000
const LAST_RUN_KEY = "servos-offerings-sync:last-run"
/** One toast id, so the result replaces the "Syncing…" toast instead of stacking under it. */
const TOAST_ID = "servos-offerings-sync"

type Outcome = { manual: boolean; summary: SyncSummary } | { manual: boolean; error: unknown }

/** The open Studio layout listens here for the sync's start and outcome, and shows toasts. */
const listeners = { start: new Set<() => void>(), result: new Set<(outcome: Outcome) => void>() }

function announce(outcome: Outcome) {
  for (const listener of listeners.result) listener(outcome)
}

let running: Promise<SyncSummary> | null = null

/** Runs the sync as the logged-in user. Calls made while one runs share its result. */
function run(client: SanityClient) {
  running ??= syncOfferings({
    sanity: client,
    servos,
    languages: languages.map((language) => language.code),
  }).finally(() => {
    running = null
  })
  return running
}

/** Runs the sync and hands the outcome to the layout, which shows the toast. */
async function runAndAnnounce(client: SanityClient, manual: boolean) {
  let outcome: Outcome
  try {
    outcome = { manual, summary: await run(client) }
  } catch (error) {
    outcome = { manual, error }
  }
  announce(outcome)
}

/** For the "Sync from SERVOS now" menu item in the structure. */
export function syncOfferingsNow(client: SanityClient) {
  if (!env.servosApiKey) {
    const error = new Error("Add PUBLIC_SERVOS_API_KEY to .env.local first.")
    announce({ manual: true, error })
    return
  }
  for (const listener of listeners.start) listener()
  void runAndAnnounce(client, true)
}

function ranRecently() {
  try {
    const last = Number(window.sessionStorage.getItem(LAST_RUN_KEY))
    return Number.isFinite(last) && Date.now() - last < INTERVAL_MS
  } catch {
    return false
  }
}

function markRun() {
  try {
    window.sessionStorage.setItem(LAST_RUN_KEY, String(Date.now()))
  } catch {
    // Storage can be blocked. The sync then runs on every Studio load, which is harmless.
  }
}

function describe({ created, updated, deactivated }: SyncSummary) {
  return [
    created > 0 && `${created} new`,
    updated > 0 && `${updated} updated`,
    deactivated > 0 && `${deactivated} removed from SERVOS`,
  ]
    .filter(Boolean)
    .join(", ")
}

/**
 * Wraps the Studio layout. Syncs once when Studio opens (unless it ran in the last
 * ten minutes) and shows a toast when the sync changed something.
 * Failures only reach the console: editors without write access should not see an error.
 */
function OfferingsSyncLayout(props: LayoutProps) {
  const client = useClient({ apiVersion })
  const toast = useToast()

  useEffect(() => {
    function show(outcome: Outcome) {
      if ("error" in outcome) {
        console.warn("Could not sync offerings from SERVOS.", outcome.error)
        if (outcome.manual) {
          toast.push({
            id: TOAST_ID,
            status: "error",
            title: "Could not sync offerings from SERVOS",
            description: outcome.error instanceof Error ? outcome.error.message : String(outcome.error),
          })
        }
        return
      }

      const { summary, manual } = outcome
      for (const failure of summary.failedSections) {
        console.warn(`Could not list SERVOS ${failure.section}: ${failure.message}`)
      }
      const changes = describe(summary)
      if (!changes && !manual) return
      toast.push({
        id: TOAST_ID,
        status: summary.failedSections.length > 0 ? "warning" : "success",
        title: changes ? "Offerings synced from SERVOS" : "Offerings are up to date",
        description: [
          changes ? `${changes}.` : `${summary.total} documents match SERVOS.`,
          summary.failedSections.length > 0 &&
            `Skipped: ${summary.failedSections.map((failure) => failure.section).join(", ")}.`,
        ]
          .filter(Boolean)
          .join(" "),
      })
    }

    function showStart() {
      toast.push({ id: TOAST_ID, status: "info", title: "Syncing offerings from SERVOS…", duration: 60_000 })
    }

    listeners.result.add(show)
    listeners.start.add(showStart)
    return () => {
      listeners.result.delete(show)
      listeners.start.delete(showStart)
    }
  }, [toast])

  useEffect(() => {
    if (!env.servosApiKey || ranRecently()) return
    markRun()
    void runAndAnnounce(client, false)
  }, [client])

  return props.renderDefault(props)
}

/** Keeps the `offering` documents in step with the SERVOS catalog while editors work. */
export const offeringsSync = definePlugin({
  name: "servos-offerings-sync",
  studio: { components: { layout: OfferingsSyncLayout } },
})

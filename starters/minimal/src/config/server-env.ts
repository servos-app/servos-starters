/**
 * Server-only secrets. Unlike `env.ts`, nothing here may reach the browser or Studio.
 *
 * - The names have no `PUBLIC_` prefix, so Vite never puts their values in a bundle.
 * - The values are read from `process.env` when a request comes in, not at import time.
 * - Import this file only from server route handlers (`server.handlers` in `src/routes/api/`).
 */
export function serverEnv() {
  return {
    /** A Sanity API token with Editor rights. Lets `/api/sync-offerings` write. */
    sanityWriteToken: process.env.SANITY_WRITE_TOKEN || undefined,
    /** A long random string. Timers call `/api/sync-offerings` with `Authorization: Bearer <secret>`. */
    syncSecret: process.env.SYNC_SECRET || undefined,
  }
}

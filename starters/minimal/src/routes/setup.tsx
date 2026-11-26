import { createFileRoute } from "@tanstack/react-router"
import { Check, X } from "lucide-react"
import type { ReactNode } from "react"

import { buttonVariants } from "@/components/ui/button"
import { env, missingEnv } from "@/config/env"

/**
 * Shown while `.env.local` is incomplete. Every page redirects here until the site
 * has what it needs. Developers see it, visitors should not: fix the env before deploy.
 */
export const Route = createFileRoute("/setup")({
  head: () => ({ meta: [{ title: "Set up the site" }, { name: "robots", content: "noindex" }] }),
  component: Setup,
})

const STEPS: { name: string; set: boolean; help: ReactNode }[] = [
  {
    name: "PUBLIC_SANITY_PROJECT_ID",
    set: Boolean(env.sanityProjectId),
    help: (
      <>
        Create a project at sanity.io/manage, or run <code>npx sanity init --env .env.local</code>.
      </>
    ),
  },
  {
    name: "PUBLIC_SERVOS_API_KEY",
    set: Boolean(env.servosApiKey),
    help: (
      <>
        In SERVOS: Settings → Storefront API keys → New key. Copy the <code>store_pk_…</code> key.
      </>
    ),
  },
]

function Setup() {
  return (
    <main className="container max-w-2xl py-20">
      <p className="text-small text-muted-foreground">SERVOS starter</p>
      <h1 className="mt-4 text-title">Set up the site</h1>
      <p className="mt-3 text-muted-foreground">
        Copy <code>.env.example</code> to <code>.env.local</code> and fill in these values. Then restart{" "}
        <code>npm run dev</code>.
      </p>

      <ul className="mt-10 divide-y border">
        {STEPS.map((step) => (
          <li key={step.name} className="flex gap-4 p-5">
            {step.set ? (
              <Check aria-label="Set" className="mt-0.5 size-5 shrink-0 text-foreground" />
            ) : (
              <X aria-label="Missing" className="mt-0.5 size-5 shrink-0 text-destructive" />
            )}
            <div>
              <code className="text-small">{step.name}</code>
              <p className="mt-1 text-small text-muted-foreground">{step.help}</p>
            </div>
          </li>
        ))}
      </ul>

      {missingEnv.length === 0 && (
        <a href="/" className={buttonVariants({ className: "mt-8" })}>
          Open the site
        </a>
      )}
    </main>
  )
}

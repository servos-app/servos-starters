import { createFileRoute, redirect } from "@tanstack/react-router"

import { detectLocale } from "@/i18n/detect"

/** `/` has no content. It sends the visitor to the front page in their browser's language. */
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/$locale", params: { locale: detectLocale() } })
  },
})

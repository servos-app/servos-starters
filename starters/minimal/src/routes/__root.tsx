import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router"
import type { ReactNode } from "react"

import { NotFound } from "@/components/site/status-pages"
import { FitHeadings } from "@/components/ui/fit-headings"
import { useLocale } from "@/i18n/use-locale"
import appCss from "@/styles/app.css?url"

export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: () => (
    <main>
      <NotFound />
    </main>
  ),
})

/** The HTML document. `lang` follows the language in the URL. */
function RootDocument({ children }: { children: ReactNode }) {
  const locale = useLocale()

  return (
    <html lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <FitHeadings />
        <Scripts />
      </body>
    </html>
  )
}

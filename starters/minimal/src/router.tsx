import { createRouter } from "@tanstack/react-router"

import { ErrorPage, NotFound } from "@/components/site/status-pages"

import { routeTree } from "./routeTree.gen"

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    // Start loading a page's data when the visitor hovers or focuses its link.
    defaultPreload: "intent",
    defaultNotFoundComponent: NotFound,
    defaultErrorComponent: ErrorPage,
  })
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}

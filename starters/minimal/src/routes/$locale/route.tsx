import { CartProvider, ServosProvider } from "@servos/react"
import { createFileRoute, notFound, Outlet, redirect, rootRouteId } from "@tanstack/react-router"

import { BookingProvider } from "@/components/servos/booking-provider"
import { HrefLink } from "@/components/site/href-link"
import { SiteShell } from "@/components/site/site-shell"
import { NotFound } from "@/components/site/status-pages"
import { env, missingEnv } from "@/config/env"
import { isLocale, languageOf } from "@/i18n/config"
import { client } from "@/sanity/lib/client"
import { LAYOUT_QUERY } from "@/sanity/queries"

/**
 * Every page in one language: `/nb/…`, `/en/…`.
 * Checks the language, loads header and footer from Sanity, and gives the booking widgets
 * its language and its addresses (`/<locale>/book/…`).
 */
export const Route = createFileRoute("/$locale")({
  beforeLoad: ({ params }) => {
    if (missingEnv.length > 0) throw redirect({ to: "/setup" })
    if (!isLocale(params.locale)) throw notFound({ routeId: rootRouteId })
    return { locale: params.locale }
  },
  loader: async ({ context }) => ({
    layout: await client.fetch(LAYOUT_QUERY, { locale: context.locale }),
  }),
  staleTime: 5 * 60_000,
  component: LocaleLayout,
  notFoundComponent: NotFound,
})

function LocaleLayout() {
  const { locale } = Route.useRouteContext()
  const { layout } = Route.useLoaderData()

  return (
    <ServosProvider apiKey={env.servosApiKey ?? ""} baseUrl={env.servosBaseUrl} locale={languageOf(locale).intl}>
      <CartProvider>
        <BookingProvider language={languageOf(locale).servos} basePath={`/${locale}/book`} linkComponent={HrefLink}>
          <SiteShell layout={layout}>
            <Outlet />
          </SiteShell>
        </BookingProvider>
      </CartProvider>
    </ServosProvider>
  )
}

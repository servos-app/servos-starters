import { createFileRoute, notFound } from "@tanstack/react-router"

import { everyLocale } from "@/i18n/alternates"
import { layoutFrom, seoHead } from "@/lib/seo"
import { Modules, startsWithHero } from "@/modules/render"
import { client } from "@/sanity/lib/client"
import { HOME_QUERY } from "@/sanity/queries"

export const Route = createFileRoute("/$locale/")({
  loader: async ({ context }) => {
    const home = await client.fetch(HOME_QUERY, { locale: context.locale })
    if (!home) throw notFound()
    return { home }
  },
  head: ({ loaderData, params, match, matches }) => {
    const siteName = layoutFrom(matches)?.settings?.siteName
    const home = loaderData?.home
    return seoHead({
      locale: match.context.locale,
      path: `/${params.locale}`,
      title: home?.seo?.title || siteName || home?.title || "",
      description: home?.seo?.description,
      image: home?.seo?.image,
      alternates: everyLocale(""),
      siteName,
    })
  },
  component: HomePage,
})

function HomePage() {
  const { home } = Route.useLoaderData()

  return (
    <>
      {!startsWithHero(home.modules) && <h1 className="sr-only">{home.title}</h1>}
      <Modules modules={home.modules} />
    </>
  )
}

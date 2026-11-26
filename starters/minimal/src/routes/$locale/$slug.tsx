import { createFileRoute, notFound } from "@tanstack/react-router"

import { fromTranslations } from "@/i18n/alternates"
import { layoutFrom, seoHead, titleWith } from "@/lib/seo"
import { Modules, startsWithHero } from "@/modules/render"
import { client } from "@/sanity/lib/client"
import { PAGE_QUERY } from "@/sanity/queries"

export const Route = createFileRoute("/$locale/$slug")({
  loader: async ({ context, params }) => {
    const page = await client.fetch(PAGE_QUERY, { locale: context.locale, slug: params.slug })
    if (!page) throw notFound()
    // The language switcher and hreflang use these. Languages without a translation are left out.
    return { page, alternates: fromTranslations(page.translations) }
  },
  head: ({ loaderData, params, match, matches }) => {
    const layout = layoutFrom(matches)
    const page = loaderData?.page
    return seoHead({
      locale: match.context.locale,
      path: `/${params.locale}/${params.slug}`,
      title: titleWith(page?.seo?.title || page?.title, layout?.settings?.siteName),
      description: page?.seo?.description || layout?.home?.seo?.description,
      image: page?.seo?.image?.asset ? page.seo.image : layout?.home?.seo?.image,
      alternates: loaderData?.alternates,
      siteName: layout?.settings?.siteName,
    })
  },
  component: Page,
})

function Page() {
  const { page } = Route.useLoaderData()

  return (
    <>
      {!startsWithHero(page.modules) && <h1 className="sr-only">{page.title}</h1>}
      <Modules modules={page.modules} />
    </>
  )
}

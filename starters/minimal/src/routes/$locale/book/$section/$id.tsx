import { ServosError } from "@servos/react"
import { createFileRoute, notFound } from "@tanstack/react-router"

import { bookingPages } from "@/components/booking/pages"
import { isBookingSection } from "@/config/booking"
import { everyLocale } from "@/i18n/alternates"
import { getOffering } from "@/lib/catalog"
import { layoutFrom, seoHead, titleWith } from "@/lib/seo"
import { servos } from "@/lib/servos-client"
import { client } from "@/sanity/lib/client"
import { OFFERING_QUERY } from "@/sanity/queries"

export const Route = createFileRoute("/$locale/book/$section/$id")({
  beforeLoad: ({ params }) => {
    if (!isBookingSection(params.section)) throw notFound()
    return { section: params.section }
  },
  // Loads the offering on the server too, so the title, share card and structured data
  // are in the HTML. The page loads its own SERVOS data for booking.
  // The editor's content (photos, amenities, questions, modules) comes from the synced
  // Sanity `offering` document; without one the page shows the SERVOS data alone.
  loader: async ({ context, params }) => {
    const [offering, content] = await Promise.all([
      getOffering(servos, context.section, params.id).catch((error: unknown) => {
        if (error instanceof ServosError && error.status === 404) throw notFound()
        // SERVOS is unreachable: draw the page anyway. The page shows its own error.
        return null
      }),
      client
        .fetch(OFFERING_QUERY, { section: context.section, id: params.id, language: context.locale })
        .catch(() => null),
    ])
    return { offering, content }
  },
  head: ({ loaderData, match, matches, params }) => {
    const { locale, section } = match.context
    const layout = layoutFrom(matches)
    const offering = loaderData?.offering
    const seo = loaderData?.content?.seo
    return seoHead({
      locale,
      path: `/${locale}/book/${section}/${params.id}`,
      title: titleWith(seo?.title || offering?.name, layout?.settings?.siteName),
      description: seo?.description || offering?.description,
      image: offering?.image,
      alternates: everyLocale(`/book/${section}/${params.id}`),
      siteName: layout?.settings?.siteName,
      jsonLd: offering
        ? {
            "@type": bookingPages[section].schemaType,
            name: offering.name,
            description: offering.description,
            image: offering.image,
          }
        : undefined,
    })
  },
  component: OfferingPage,
})

function OfferingPage() {
  const { section } = Route.useRouteContext()
  const { id } = Route.useParams()
  const { content } = Route.useLoaderData()
  const { Detail } = bookingPages[section]
  return <Detail id={id} content={content} />
}

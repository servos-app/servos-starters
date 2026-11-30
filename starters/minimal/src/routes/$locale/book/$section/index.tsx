import { createFileRoute, notFound } from "@tanstack/react-router"

import { bookingPages } from "@/components/booking/pages"
import { resolveStrings } from "@/components/servos/strings"
import { isBookingSection } from "@/config/booking"
import { everyLocale } from "@/i18n/alternates"
import { languageOf } from "@/i18n/config"
import { layoutFrom, seoHead, titleWith } from "@/lib/seo"

export const Route = createFileRoute("/$locale/book/$section/")({
  beforeLoad: ({ params }) => {
    if (!isBookingSection(params.section)) throw notFound()
    return { section: params.section }
  },
  head: ({ match, matches }) => {
    const { locale, section } = match.context
    const layout = layoutFrom(matches)
    const strings = resolveStrings(languageOf(locale).servos).offerings
    return seoHead({
      locale,
      path: `/${locale}/book/${section}`,
      title: titleWith(strings[bookingPages[section].title], layout?.settings?.siteName),
      description: layout?.home?.seo?.description,
      alternates: everyLocale(`/book/${section}`),
      siteName: layout?.settings?.siteName,
    })
  },
  component: SectionPage,
})

function SectionPage() {
  const { section } = Route.useRouteContext()
  const { List } = bookingPages[section]
  return <List />
}

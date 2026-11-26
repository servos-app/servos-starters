import { createFileRoute } from "@tanstack/react-router"

import { BookingHome } from "@/components/booking/booking-home"
import { everyLocale } from "@/i18n/alternates"
import { messages } from "@/i18n/messages"
import { layoutFrom, seoHead, titleWith } from "@/lib/seo"

export const Route = createFileRoute("/$locale/book/")({
  head: ({ match, matches }) => {
    const locale = match.context.locale
    const layout = layoutFrom(matches)
    return seoHead({
      locale,
      path: `/${locale}/book`,
      title: titleWith(messages[locale].nav.book, layout?.settings?.siteName),
      description: layout?.home?.seo?.description,
      alternates: everyLocale("/book"),
      siteName: layout?.settings?.siteName,
    })
  },
  component: BookingHome,
})

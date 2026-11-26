import type { ReactNode } from "react"

import { useLocale, useMessages } from "@/i18n/use-locale"
import { resolveHref } from "@/sanity/lib/links"

import { HrefLink } from "./href-link"
import { LanguageSwitcher } from "./language-switcher"
import type { LayoutData } from "./layout-types"
import { SiteLogo } from "./site-logo"

const linkClass = "text-small transition-opacity duration-150 hover:opacity-60"

/** Black footer: Contact, More, Language and social media in columns, the logo on the right. */
export function Footer({ layout }: { layout: LayoutData }) {
  const locale = useLocale()
  const messages = useMessages()
  const siteName = layout.settings?.siteName ?? ""
  const links = layout.navigation?.footer ?? []
  const social = layout.settings?.social ?? []

  return (
    <footer className="tone-dark">
      <div className="container grid gap-12 pt-16 pb-14 sm:grid-cols-2 md:pt-24 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto] lg:gap-grid">
        <Column title={messages.footer.contact}>
          <p className="text-small">{siteName}</p>
          {layout.navigation?.footerText && (
            <p className="mt-1 max-w-[32ch] text-small whitespace-pre-line">{layout.navigation.footerText}</p>
          )}
        </Column>

        {links.length > 0 && (
          <Column title={messages.footer.more}>
            <ul className="flex flex-col gap-1">
              {links.map((link) => {
                const href = resolveHref(link, locale)
                return href ? (
                  <li key={link._key}>
                    <HrefLink href={href} className={linkClass}>
                      {link.label}
                    </HrefLink>
                  </li>
                ) : null
              })}
            </ul>
          </Column>
        )}

        <div className="flex flex-col gap-10">
          <Column title={messages.footer.language}>
            <LanguageSwitcher variant="column" />
          </Column>
          {social.length > 0 && (
            <Column title={messages.footer.social}>
              <ul className="flex flex-col gap-1">
                {social.map((item) => (
                  <li key={item._key}>
                    <a href={item.url ?? "#"} className={linkClass} rel="noreferrer" target="_blank">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Column>
          )}
        </div>

        <SiteLogo settings={layout.settings} className="lg:justify-self-end" />
      </div>

      <div className="container">
        <p className="border-t border-border py-6 text-micro text-muted-foreground">
          © {layout.now.slice(0, 4)} {siteName}. {messages.footer.rights}.
        </p>
      </div>
    </footer>
  )
}

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-4 text-small text-muted-foreground">{title}</h2>
      {children}
    </div>
  )
}

import { X } from "lucide-react"
import { useEffect, useRef } from "react"

import { Button } from "@/components/ui/button"
import { useLocale, useMessages } from "@/i18n/use-locale"
import { resolveHref } from "@/sanity/lib/links"
import { useUiStore } from "@/stores/ui"

import { ButtonLink, HrefLink } from "./href-link"
import { LanguageSwitcher } from "./language-switcher"
import type { LayoutData } from "./layout-types"

/**
 * The menu: a black panel from the right with the main links as lined rows.
 * A native <dialog>, so focus trapping, Escape and the inert page behind it come from the browser.
 * The slide is CSS (`.drawer` in app.css).
 */
export function MobileMenu({ layout }: { layout: LayoutData }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const locale = useLocale()
  const messages = useMessages()
  const open = useUiStore((state) => state.menuOpen)
  const closeMenu = useUiStore((state) => state.closeMenu)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) {
      element.showModal()
      // Focus the panel, not the first language link, so no focus ring shows on open.
      panel.current?.focus()
    }
    if (!open && element.open) element.close()
  }, [open])

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- the click is for the backdrop only; Escape is the keyboard way and the dialog handles it itself
    <dialog
      ref={dialog}
      id="mobile-menu"
      aria-label={messages.nav.menu}
      className="drawer tone-dark"
      // Escape closes the dialog itself; keep the store in step.
      onClose={closeMenu}
      // A click on the backdrop lands on the <dialog> itself, not on its content.
      onClick={(event) => event.target === event.currentTarget && closeMenu()}
    >
      <div ref={panel} tabIndex={-1} className="flex h-full flex-col px-gutter outline-none">
        <div className="flex h-(--header-height) shrink-0 items-center justify-between">
          <LanguageSwitcher />
          <Button variant="outline" size="icon" aria-label={messages.nav.closeMenu} onClick={closeMenu}>
            <X aria-hidden strokeWidth={1} />
          </Button>
        </div>

        <nav aria-label="Main" className="flex flex-col pt-8 pb-12">
          {layout.navigation?.header?.map((link) => {
            const href = resolveHref(link, locale)
            if (!href) return null
            return (
              <HrefLink
                key={link._key}
                href={href}
                className="border-b border-border py-3 text-heading transition-opacity duration-150 first:border-t hover:opacity-60"
              >
                {link.label}
              </HrefLink>
            )
          })}
        </nav>

        <div className="mt-auto flex flex-col items-start gap-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
          {layout.navigation?.footerText && (
            <p className="max-w-[36ch] text-small whitespace-pre-line text-muted-foreground">
              {layout.navigation.footerText}
            </p>
          )}
          <ButtonLink href={`/${locale}/book`}>{messages.nav.book}</ButtonLink>
        </div>
      </div>
    </dialog>
  )
}

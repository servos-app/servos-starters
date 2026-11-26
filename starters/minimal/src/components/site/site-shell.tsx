import { useRouter } from "@tanstack/react-router"
import { useEffect, type ReactNode } from "react"

import { CartSheet } from "@/components/servos/cart-sheet"
import { useMessages } from "@/i18n/use-locale"
import { useUiStore } from "@/stores/ui"

import { Footer } from "./footer"
import { Header } from "./header"
import type { LayoutData } from "./layout-types"
import { MobileMenu } from "./mobile-menu"

/** Header, main content, footer, the mobile menu and the cart. Every page in a language uses it. */
export function SiteShell({ layout, children }: { layout: LayoutData; children: ReactNode }) {
  const messages = useMessages()
  const router = useRouter()
  const closeMenu = useUiStore((state) => state.closeMenu)

  // A link in the menu moves to a new page; the menu closes with it.
  useEffect(() => router.subscribe("onResolved", closeMenu), [router, closeMenu])

  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#content"
        className="sr-only text-small focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-button focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {messages.skipToContent}
      </a>
      <Header layout={layout} />
      <main id="content" className="flex-1 pt-(--header-height)">
        {children}
      </main>
      <Footer layout={layout} />
      <MobileMenu layout={layout} />
      <CartSheet />
    </div>
  )
}

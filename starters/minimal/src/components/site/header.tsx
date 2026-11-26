import { useLocation } from "@tanstack/react-router"
import { useEffect, useRef, useState } from "react"

import { CartButton } from "@/components/servos/cart-button"
import { Button } from "@/components/ui/button"
import { useLocale, useMessages } from "@/i18n/use-locale"
import { cn } from "@/lib/utils"
import { resolveHref } from "@/sanity/lib/links"
import { useUiStore } from "@/stores/ui"

import { ButtonLink, HrefLink } from "./href-link"
import type { LayoutData } from "./layout-types"
import { SiteLogo } from "./site-logo"

/**
 * Logo on the left. Links, "Book now", the cart and the menu button on the right.
 * Fixed to the top. Over a dark section or a photo it turns transparent (see `.site-header` in app.css).
 *
 * The links show only when all of them fit on one line. Editors can add any number of links,
 * so the header measures instead of guessing a breakpoint. The menu always has every link.
 */
export function Header({ layout }: { layout: LayoutData }) {
  const locale = useLocale()
  const messages = useMessages()
  const pathname = useLocation({ select: (location) => location.pathname })
  const menuOpen = useUiStore((state) => state.menuOpen)
  const openMenu = useUiStore((state) => state.openMenu)
  const header = useRef<HTMLElement>(null)
  const overDark = useOverDark(header)
  const nav = useRef<HTMLElement>(null)
  const navFits = useFits(nav)

  return (
    <header
      ref={header}
      data-over-dark={overDark === undefined ? undefined : String(overDark)}
      className="site-header fixed inset-x-0 top-0 z-40"
    >
      <div className="container flex h-(--header-height) items-center gap-6">
        <SiteLogo settings={layout.settings} />

        <nav
          ref={nav}
          aria-label="Main"
          aria-hidden={!navFits || undefined}
          inert={!navFits || undefined}
          className={cn(
            "hidden min-w-0 flex-1 items-center justify-end gap-6 overflow-hidden lg:flex",
            !navFits && "invisible",
          )}
        >
          {layout.navigation?.header?.map((link) => {
            const href = resolveHref(link, locale)
            if (!href) return null
            return (
              <HrefLink
                key={link._key}
                href={href}
                aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}
                className="shrink-0 text-small whitespace-nowrap decoration-1 underline-offset-[0.3em] transition-opacity duration-150 hover:opacity-60 aria-[current=page]:underline"
              >
                {link.label}
              </HrefLink>
            )
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <ButtonLink href={`/${locale}/book`} className="hidden sm:inline-flex">
            {messages.nav.book}
          </ButtonLink>
          <CartButton />
          <Button
            variant="outline"
            size="icon"
            aria-label={messages.nav.menu}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={openMenu}
          >
            <span aria-hidden className="flex w-3.5 flex-col gap-1">
              <span className="h-px bg-current" />
              <span className="h-px bg-current" />
            </span>
          </Button>
        </div>
      </div>
    </header>
  )
}

/**
 * True when the element's content fits its width on one line. The element keeps its space while
 * hidden, so the check stays right as the window grows again.
 */
function useFits(element: React.RefObject<HTMLElement | null>) {
  const [fits, setFits] = useState(true)

  useEffect(() => {
    const target = element.current
    if (!target) return
    // Sum the links' widths. scrollWidth misses overflow on the left, which is where right-aligned links spill.
    const check = () => {
      const gap = Number.parseFloat(getComputedStyle(target).columnGap) || 0
      const children = [...target.children]
      const needed =
        children.reduce((sum, child) => sum + child.getBoundingClientRect().width, 0) +
        gap * Math.max(0, children.length - 1)
      setFits(needed <= target.clientWidth + 1)
    }
    const observer = new ResizeObserver(check)
    observer.observe(target)
    for (const child of target.children) observer.observe(child)
    check()
    return () => observer.disconnect()
  }, [element])

  return fits
}

/**
 * True while the header sits over an element marked `data-header-tone="dark"`.
 * The nearest marker wins, so a photo marked `data-header-tone="light"` inside a dark section
 * gives the solid header: white text over a bright photo is hard to read.
 * It checks what is under the header's middle after each scroll, resize or page change.
 * `undefined` until the first check, so the CSS guess in app.css holds before the script runs.
 */
function useOverDark(header: React.RefObject<HTMLElement | null>) {
  const [overDark, setOverDark] = useState<boolean>()

  useEffect(() => {
    let frame = 0
    function check() {
      frame = 0
      const element = header.current
      if (!element) return
      const y = element.offsetHeight / 2
      const below = document
        .elementsFromPoint(window.innerWidth / 2, y)
        .find((candidate) => !element.contains(candidate))
      setOverDark(below?.closest("[data-header-tone]")?.getAttribute("data-header-tone") === "dark")
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(check)
    }

    schedule()
    const mutations = new MutationObserver(schedule)
    const main = document.getElementById("content")
    if (main) mutations.observe(main, { childList: true, subtree: true })
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      mutations.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [header])

  return overDark
}

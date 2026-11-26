import { useLanguageLinks } from "@/i18n/alternates"
import { languages } from "@/i18n/config"
import { useLocale, useMessages } from "@/i18n/use-locale"
import { cn } from "@/lib/utils"

import { HrefLink } from "./href-link"

/**
 * Language links that keep the visitor on the same page when a translation exists.
 * `row` shows the codes side by side (EN NB). `column` lists the full names, one per line.
 */
export function LanguageSwitcher({ variant = "row", className }: { variant?: "row" | "column"; className?: string }) {
  const locale = useLocale()
  const messages = useMessages()
  const links = useLanguageLinks()
  if (languages.length < 2) return null

  return (
    <nav
      aria-label={messages.nav.language}
      className={cn(variant === "row" ? "flex items-center gap-3" : "flex flex-col items-start gap-1", className)}
    >
      {links.map(({ language, href }) => (
        <HrefLink
          key={language.code}
          href={href}
          hrefLang={language.code}
          lang={language.code}
          aria-current={language.code === locale ? "true" : undefined}
          className={cn(
            "text-small decoration-1 underline-offset-[0.3em] transition-opacity duration-150 hover:opacity-60 aria-[current]:underline",
            variant === "row" && "uppercase",
          )}
        >
          {variant === "row" ? language.code : language.label}
        </HrefLink>
      ))}
    </nav>
  )
}

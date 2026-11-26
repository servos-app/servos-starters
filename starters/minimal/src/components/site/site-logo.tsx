import { useLocale } from "@/i18n/use-locale"
import { cn } from "@/lib/utils"
import { urlFor } from "@/sanity/lib/image"

import { HrefLink } from "./href-link"
import type { LayoutData } from "./layout-types"

/** The logo from Settings, or the site name in capitals when there is no logo. Links to the front page. */
export function SiteLogo({ settings, className }: { settings: LayoutData["settings"]; className?: string }) {
  const locale = useLocale()
  const name = settings?.siteName ?? ""

  return (
    <HrefLink href={`/${locale}`} className={cn("shrink-0 text-subtitle", className)}>
      {settings?.logo?.asset ? (
        <img src={urlFor(settings.logo).height(64).url()} alt={name} className="h-7 w-auto" />
      ) : (
        name
      )}
    </HrefLink>
  )
}

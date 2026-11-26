import { PortableText, type PortableTextComponents } from "@portabletext/react"

import { useLocale } from "@/i18n/use-locale"
import { cn } from "@/lib/utils"
import type { RichTextData } from "@/modules/types"
import { resolveHref, type LinkTarget } from "@/sanity/lib/links"

import { HrefLink } from "./href-link"

function InlineLink({ value, children }: { value?: LinkTarget; children: React.ReactNode }) {
  const locale = useLocale()
  const href = value ? resolveHref(value, locale) : undefined
  if (!href) return children
  return (
    <HrefLink href={href} className="text-foreground link-underline">
      {children}
    </HrefLink>
  )
}

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p>{children}</p>,
    h2: ({ children }) => <h2 className="mt-12 mb-6 text-title text-foreground first:mt-0">{children}</h2>,
    h3: ({ children }) => <h3 className="mt-10 text-heading text-foreground first:mt-0">{children}</h3>,
    blockquote: ({ children }) => <blockquote className="text-heading text-foreground">{children}</blockquote>,
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-2 pl-5">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-2 pl-5">{children}</ol>,
  },
  marks: {
    inlineLink: InlineLink,
  },
}

/** Sanity rich text, styled for reading: 65 characters per line, even spacing between blocks. */
export function RichText({ value, className }: { value: RichTextData | null; className?: string }) {
  if (!value?.length) return null
  return (
    <div className={cn("max-w-[60ch] text-body text-muted-foreground [&>*+*]:mt-5", className)}>
      <PortableText value={value} components={components} />
    </div>
  )
}

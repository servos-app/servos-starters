import { useRouter, type ErrorComponentProps } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"
import { useLocale, useMessages } from "@/i18n/use-locale"

import { ButtonLink } from "./href-link"

function StatusLayout({ code, children }: { code: string; children: React.ReactNode }) {
  return (
    <div className="container flex min-h-[60svh] flex-col items-start justify-center gap-4 py-24">
      <p className="text-small text-muted-foreground tabular-nums">{code}</p>
      {children}
    </div>
  )
}

export function NotFound() {
  const messages = useMessages()
  const locale = useLocale()
  return (
    <StatusLayout code="404">
      <h1 className="text-display">{messages.notFound.title}</h1>
      <p className="max-w-md text-muted-foreground">{messages.notFound.body}</p>
      <ButtonLink href={`/${locale}`} className="mt-4">
        {messages.notFound.home}
      </ButtonLink>
    </StatusLayout>
  )
}

export function ErrorPage({ error }: ErrorComponentProps) {
  const messages = useMessages()
  const router = useRouter()
  if (import.meta.env.DEV) console.error(error)

  return (
    <StatusLayout code="500">
      <h1 className="text-display">{messages.error.title}</h1>
      <p className="max-w-md text-muted-foreground">{messages.error.body}</p>
      <Button className="mt-4" onClick={() => router.invalidate()}>
        {messages.error.retry}
      </Button>
    </StatusLayout>
  )
}

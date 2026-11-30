import { type Media } from "@servos/react"
import { ChevronLeft } from "lucide-react"
import type { ReactNode } from "react"

import { useBooking } from "@/components/servos/booking-provider"
import { Link } from "@/components/servos/link"
import { pressable } from "@/components/servos/shared"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function QuickAddPane({
  onBack,
  media,
  title,
  meta,
  description,
  children,
  error,
  actionLabel,
  actionDisabled,
  onAction,
  detailsHref,
  onNavigate,
}: {
  onBack: () => void
  media?: Media | null
  title: string
  meta: ReactNode
  description?: string
  children: ReactNode
  error?: string | null
  actionLabel: string
  actionDisabled: boolean
  onAction: () => void
  detailsHref: string
  onNavigate: () => void
}) {
  const strings = useBooking().strings.cart

  return (
    <>
      <div className="flex h-14 shrink-0 items-center border-b border-border px-3">
        <button
          type="button"
          onClick={onBack}
          className={cn(
            "flex items-center gap-1 py-1.5 pr-2 pl-1 text-small decoration-1 underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring",
            pressable,
          )}
        >
          <ChevronLeft className="size-5" />
          {strings.backToCart}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="flex flex-col gap-8 px-5 pt-5 pb-8">
          <div className="flex flex-col gap-5">
            {media && (
              <div className="relative aspect-2/1 overflow-hidden bg-secondary">
                <img
                  src={media.display_url}
                  srcSet={media.srcset}
                  sizes="(min-width: 640px) 480px, 100vw"
                  alt=""
                  className="absolute inset-0 size-full object-cover"
                />
              </div>
            )}
            <div className="flex flex-col gap-2">
              <h2 className="text-subtitle text-balance">{title}</h2>
              <p className="text-small text-muted-foreground tabular-nums">{meta}</p>
              {description && <p className="pt-1 text-small text-pretty text-muted-foreground">{description}</p>}
            </div>
          </div>
          {children}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-center gap-3 border-t border-border p-5">
        {error && (
          <p role="alert" className="text-small text-destructive">
            {error}
          </p>
        )}
        <Button
          type="button"
          variant="default"
          className="w-full tabular-nums"
          disabled={actionDisabled}
          onClick={onAction}
        >
          {actionLabel}
        </Button>
        <Link
          href={detailsHref}
          onClick={onNavigate}
          className="text-small text-muted-foreground link-underline outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          {strings.seeFullDetails}
        </Link>
      </div>
    </>
  )
}

export function QuickAddSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-micro text-muted-foreground">{label}</h3>
      {children}
    </section>
  )
}

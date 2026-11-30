import { formatDayRange, formatMoment, useServos, type CartItem, type CartPackage } from "@servos/react"
import { ImageIcon } from "lucide-react"

import { useBooking } from "@/components/servos/booking-provider"
import { type CartStrings } from "@/components/servos/strings/cart"

export function CartItemCard({
  item,
  onRemove,
  isLoading,
}: {
  item: CartItem
  onRemove: () => void
  isLoading: boolean
}) {
  const { locale, timeZone } = useServos()
  const { strings } = useBooking()

  return (
    <CartLine
      thumbnailUrl={item.thumbnail?.thumbnail_url}
      title={item.title}
      total={item.prices.total.formatted}
      lines={detailLines(item, strings.cart, locale, timeZone)}
      onRemove={onRemove}
      isLoading={isLoading}
    />
  )
}

export function CartPackageCard({
  cartPackage,
  onRemove,
  isLoading,
}: {
  cartPackage: CartPackage
  onRemove: () => void
  isLoading: boolean
}) {
  return (
    <CartLine
      thumbnailUrl={cartPackage.thumbnail_url ?? undefined}
      title={cartPackage.name}
      total={cartPackage.total.formatted}
      lines={[cartPackage.description, ...cartPackage.addon_lines]}
      onRemove={onRemove}
      isLoading={isLoading}
    />
  )
}

function CartLine({
  thumbnailUrl,
  title,
  total,
  lines,
  onRemove,
  isLoading,
}: {
  thumbnailUrl?: string
  title: string
  total: string
  lines: string[]
  onRemove: () => void
  isLoading: boolean
}) {
  const strings = useBooking().strings.cart

  return (
    <div className="flex gap-4 px-6 py-5">
      <div className="relative size-20 shrink-0 overflow-hidden bg-secondary">
        {thumbnailUrl ? (
          <img src={thumbnailUrl} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ImageIcon className="size-6 text-muted-foreground" strokeWidth={1} />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="truncate text-body">{title}</h3>
          <p className="shrink-0 text-body tabular-nums">{total}</p>
        </div>
        {lines.map((line) => (
          <p key={line} className="text-small text-muted-foreground tabular-nums">
            {line}
          </p>
        ))}
        <button
          type="button"
          onClick={onRemove}
          disabled={isLoading}
          className="mt-2 w-fit text-small text-muted-foreground link-underline outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
          aria-label={strings.removeLabel(title)}
        >
          {strings.remove}
        </button>
      </div>
    </div>
  )
}

function detailLines(item: CartItem, strings: CartStrings, locale: string, timeZone: string) {
  const startsAt = item.starts_at && formatMoment(item.starts_at, locale, timeZone)

  if (item.kind === "stay") {
    return [
      formatDayRange(item.starts_at, item.ends_at, locale),
      [
        counted(item.duration_nights, strings.nights),
        counted(item.occupancy?.adults, strings.adults),
        counted(item.occupancy?.children, strings.children),
      ]
        .filter(Boolean)
        .join(" · "),
    ].filter(Boolean)
  }

  if (item.kind === "booking") {
    return [
      item.service_variant_name,
      startsAt,
      item.guest_count && item.guest_count > 1 ? strings.guests(item.guest_count) : undefined,
    ].filter((line): line is string => Boolean(line))
  }

  return [item.summary, startsAt].filter((line): line is string => Boolean(line))
}

function counted(count: number | undefined, label: (count: number) => string) {
  return count && count > 0 ? label(count) : undefined
}

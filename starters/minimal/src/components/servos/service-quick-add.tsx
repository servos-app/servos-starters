import {
  formatAmount,
  formatDay,
  formatMoment,
  useServiceBooking,
  useServos,
  type CartVisit,
  type Service,
} from "@servos/react"
import { Loader2 } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { useId, useState } from "react"

import { useBooking } from "@/components/servos/booking-provider"
import { QuickAddPane, QuickAddSection } from "@/components/servos/quick-add-pane"
import { QuantityStepper } from "@/components/servos/stepper"
import { LOW_CAPACITY } from "@/components/servos/suggestion-row"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/* A time is an outline pill. The chosen time is the filled pill. */
const PILL = "h-11 flex-col gap-0 px-2 tabular-nums"

/* --ease-in-out from theme.css: the marker moves across the screen. */
const SLIDE = { type: "tween", ease: [0.77, 0, 0.175, 1], duration: 0.3 } as const

export function ServiceQuickAdd({
  service,
  visit,
  onBack,
  onAdded,
  onNavigate,
}: {
  service: Service
  visit: CartVisit
  onBack: () => void
  onAdded: () => void
  onNavigate: () => void
}) {
  const { locale, timeZone } = useServos()
  const { strings: allStrings, routes } = useBooking()
  const strings = allStrings.cart
  const booking = useServiceBooking(service, {
    range: { startDate: visit.startDate, endDate: visit.endDate },
    initialGuestCount: visit.guests,
  })
  const [chosenDayKey, setChosenDayKey] = useState<string | null>(null)
  const { variant, slot, isShared, price } = booking

  if (!variant || !price) return null

  const dayKey = chosenDayKey ?? visit.dayKeys.find((candidate) => booking.slotsOnDate(candidate).length > 0)
  const slots = dayKey ? booking.slotsOnDate(dayKey) : []
  const guestCount = isShared ? Math.min(booking.guestCount, Math.max(1, booking.maxGuests)) : 1
  const total = formatAmount(price.cents * guestCount, price.currency, locale)

  const handleAdd = async () => {
    if (await booking.add()) onAdded()
  }

  return (
    <QuickAddPane
      onBack={onBack}
      media={service.medias[0] ?? service.thumbnail}
      title={service.name}
      meta={
        <>
          {price.formatted} {isShared ? strings.perPerson : strings.perBooking}
          {" · "}
          {strings.duration(variant.duration_minutes)}
        </>
      }
      description={service.short_description}
      error={
        booking.error?.message ?? (booking.availabilityError ? allStrings.experiences.couldNotLoadTimes : undefined)
      }
      actionLabel={booking.isAdding ? strings.adding : slot ? strings.addTotal(total) : strings.chooseTime}
      actionDisabled={!slot || booking.isAdding}
      onAction={() => void handleAdd()}
      detailsHref={routes.experience(service.public_id)}
      onNavigate={onNavigate}
    >
      {booking.variants.length > 1 && (
        <QuickAddSection label={strings.option}>
          <Segments
            options={booking.variants.map((candidate) => ({
              key: candidate.public_id,
              disabled: !candidate.sales_currently_open,
              value: candidate.name,
              caption: candidate.price.formatted,
            }))}
            selectedKey={variant.public_id}
            onSelect={booking.selectVariant}
          />
        </QuickAddSection>
      )}

      <QuickAddSection label={strings.day}>
        <Segments
          options={visit.dayKeys.map((candidate) => ({
            key: candidate,
            disabled: booking.slotsOnDate(candidate).length === 0,
            value: formatDay(candidate, locale, { day: "numeric", month: "short" }),
            caption: formatDay(candidate, locale, { weekday: "short" }),
          }))}
          captionFirst
          selectedKey={dayKey}
          onSelect={(key) => {
            setChosenDayKey(key)
            booking.clearSlot()
          }}
        />
      </QuickAddSection>

      <QuickAddSection label={strings.time}>
        {booking.isLoadingSlots ? (
          <div className="flex h-11 items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : slots.length === 0 ? (
          <p className="flex h-11 items-center text-small text-muted-foreground">{strings.noTimesLeft}</p>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {slots.map((candidate) => (
              <button
                key={candidate.starts_at}
                type="button"
                aria-pressed={candidate.starts_at === slot?.starts_at}
                onClick={() => booking.selectSlot(candidate)}
                className={cn(
                  buttonVariants({
                    variant: candidate.starts_at === slot?.starts_at ? "default" : "outline",
                  }),
                  PILL,
                )}
              >
                {formatMoment(candidate.starts_at, locale, timeZone, {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {isShared && candidate.available_capacity <= LOW_CAPACITY && (
                  <span className="text-micro leading-none opacity-70">
                    {strings.left(candidate.available_capacity)}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </QuickAddSection>

      {isShared && (
        <div className="flex items-center justify-between gap-4 border-t border-border pt-5">
          <h3 className="text-micro text-muted-foreground">{strings.guestsLabel}</h3>
          <QuantityStepper
            subject={strings.guestsSubject}
            value={guestCount}
            onChange={booking.setGuestCount}
            min={1}
            max={Math.max(1, booking.maxGuests)}
          />
        </div>
      )}
    </QuickAddPane>
  )
}

function Segments({
  options,
  selectedKey,
  onSelect,
  captionFirst = false,
}: {
  options: { key: string; disabled: boolean; value: string; caption: string }[]
  selectedKey?: string
  onSelect: (key: string) => void
  captionFirst?: boolean
}) {
  const thumbId = useId()
  const reduceMotion = useReducedMotion()

  return (
    <div className="-mx-5 scrollbar-none overflow-x-auto px-5 [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max min-w-full gap-1">
        {options.map((option) => (
          <button
            key={option.key}
            type="button"
            disabled={option.disabled}
            aria-pressed={option.key === selectedKey}
            onClick={() => onSelect(option.key)}
            className={cn(
              "relative flex min-w-20 flex-1 items-center gap-0.5 rounded-button px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-40",
              captionFirst ? "flex-col-reverse" : "flex-col",
            )}
          >
            {option.key === selectedKey && (
              <motion.span
                layoutId={thumbId}
                transition={reduceMotion ? { duration: 0 } : SLIDE}
                className="absolute inset-0 rounded-button border border-foreground"
              />
            )}
            <span className="relative text-small whitespace-nowrap tabular-nums">{option.value}</span>
            <span className="relative text-micro whitespace-nowrap text-muted-foreground tabular-nums">
              {option.caption}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

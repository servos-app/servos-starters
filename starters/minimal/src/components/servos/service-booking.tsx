import { formatDay, formatMoment, toDateParam, useServiceBooking, useServos, type Service } from "@servos/react"
import { Loader2 } from "lucide-react"
import { useState } from "react"
import { nb } from "react-day-picker/locale/nb"

import { useAddedHandler, useBooking } from "@/components/servos/booking-provider"
import { Stepper } from "@/components/servos/stepper"
import { LOW_CAPACITY } from "@/components/servos/suggestion-row"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button, buttonVariants } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { FieldButton, FieldGroup } from "@/components/ui/field-button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

type OpenField = "option" | "staff" | "date" | "time" | "guests" | null

const CALENDAR_LOCALES = { en: undefined, nb }
const DAY_LABEL = { weekday: "short", day: "numeric", month: "short" } as const
const TIME_LABEL = { hour: "2-digit", minute: "2-digit" } as const
const FIELD_POPOVER = "w-(--radix-popover-trigger-width) min-w-72 p-0 shadow-none"

type Booking = ReturnType<typeof useServiceBooking>

interface FieldControl {
  open: boolean
  onOpenChange: (open: boolean) => void
  show: (field: OpenField) => void
}

function useTimeLabel() {
  const { locale, timeZone } = useServos()

  return (moment: string) => formatMoment(moment, locale, timeZone, TIME_LABEL)
}

function useDayLabel(date: Date | null | undefined) {
  const { locale } = useServos()

  return date ? formatDay(toDateParam(date), locale, DAY_LABEL) : undefined
}

export function ServiceBooking({
  service,
  variantId,
  openCartOnAdd,
  onAdded,
}: {
  service: Service
  variantId?: string
  openCartOnAdd?: boolean
  onAdded?: () => void
}) {
  const strings = useBooking().strings.experiences
  const handleAdded = useAddedHandler({ openCartOnAdd, onAdded })
  const raw = useServiceBooking(service, { initialVariantId: variantId })
  const booking = { ...raw, add: () => raw.add().then(handleAdded) }
  const error = raw.error?.message ?? (raw.availabilityError ? strings.couldNotLoadTimes : undefined)
  const [openField, setOpenField] = useState<OpenField>(null)

  if (!booking.variant) {
    return <p className="text-body text-muted-foreground">{strings.notBookableOnline}</p>
  }

  const control = (field: Exclude<OpenField, null>): FieldControl => ({
    open: openField === field,
    onOpenChange: (open: boolean) => setOpenField(open ? field : null),
    show: setOpenField,
  })

  return (
    <>
      <FieldGroup>
        {booking.variants.length > 1 && <OptionField booking={booking} control={control("option")} />}
        {booking.showsStaff && <StaffField booking={booking} control={control("staff")} />}
        <DateField booking={booking} control={control("date")} />
        <TimeField booking={booking} control={control("time")} />
        {booking.isShared && <GuestsField booking={booking} control={control("guests")} />}
      </FieldGroup>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <BookingSummary booking={booking} onShow={setOpenField} />
    </>
  )
}

function OptionField({ booking, control }: { booking: Booking; control: FieldControl }) {
  const strings = useBooking().strings.experiences
  const { variant } = booking

  return (
    <Popover open={control.open} onOpenChange={control.onOpenChange}>
      <PopoverTrigger asChild>
        <FieldButton
          label={strings.option}
          placeholder={strings.chooseOption}
          value={variant ? `${variant.name} · ${variant.price.formatted}` : undefined}
        />
      </PopoverTrigger>
      <PopoverContent align="start" className={FIELD_POPOVER}>
        {booking.variants.map((candidate) => (
          <ChoiceRow
            key={candidate.public_id}
            selected={candidate.public_id === variant?.public_id}
            disabled={!candidate.sales_currently_open}
            title={candidate.name}
            detail={strings.duration(candidate.duration_minutes)}
            trailing={candidate.price.formatted}
            onSelect={() => {
              booking.selectVariant(candidate.public_id)
              control.show(null)
            }}
          />
        ))}
      </PopoverContent>
    </Popover>
  )
}

function StaffField({ booking, control }: { booking: Booking; control: FieldControl }) {
  const strings = useBooking().strings.experiences

  return (
    <Popover open={control.open} onOpenChange={control.onOpenChange}>
      <PopoverTrigger asChild>
        <FieldButton label={strings.staff} placeholder={strings.anyAvailable} value={booking.resource?.name} />
      </PopoverTrigger>
      <PopoverContent align="start" className={FIELD_POPOVER}>
        <ChoiceRow
          selected={!booking.resource}
          title={strings.anyAvailable}
          onSelect={() => {
            booking.selectResource(null)
            control.show(null)
          }}
        />
        {booking.resources.map((candidate) => (
          <ChoiceRow
            key={candidate.public_id}
            selected={candidate.public_id === booking.resource?.public_id}
            title={candidate.name}
            onSelect={() => {
              booking.selectResource(candidate.public_id)
              control.show(null)
            }}
          />
        ))}
      </PopoverContent>
    </Popover>
  )
}

function DateField({ booking, control }: { booking: Booking; control: FieldControl }) {
  const { strings: allStrings, language } = useBooking()
  const strings = allStrings.experiences
  const dayLabel = useDayLabel(booking.date)

  const handleSelect = (next: Date | undefined) => {
    if (!next) return

    booking.selectDate(next)
    control.show(null)
    window.setTimeout(() => control.show("time"), 0)
  }

  return (
    <Popover open={control.open} onOpenChange={control.onOpenChange}>
      <PopoverTrigger asChild>
        <FieldButton label={strings.date} placeholder={strings.chooseDate} value={dayLabel} />
      </PopoverTrigger>
      <PopoverContent align="start" className="relative w-auto p-0 shadow-none">
        <Calendar
          mode="single"
          weekStartsOn={1}
          showOutsideDays={false}
          locale={CALENDAR_LOCALES[language]}
          month={booking.month}
          onMonthChange={booking.setMonth}
          selected={booking.date ?? undefined}
          onSelect={handleSelect}
          disabled={(day: Date) => !booking.isDayAvailable(day)}
          className="p-3 [--cell-size:2.5rem]"
        />
        {booking.isLoadingSlots && (
          <div className="absolute inset-0 flex items-center justify-center bg-popover/70">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

function TimeField({ booking, control }: { booking: Booking; control: FieldControl }) {
  const strings = useBooking().strings.experiences
  const timeOf = useTimeLabel()
  const { date, slot } = booking

  return (
    <Popover open={control.open} onOpenChange={control.onOpenChange}>
      <PopoverTrigger asChild>
        <FieldButton
          label={strings.time}
          placeholder={date ? strings.chooseTime : strings.chooseDateFirst}
          value={slot ? timeOf(slot.starts_at) : undefined}
          disabled={!date}
        />
      </PopoverTrigger>
      <PopoverContent align="start" className={FIELD_POPOVER}>
        {booking.slots.length === 0 ? (
          <p className="p-4 text-small text-muted-foreground">{strings.noTimesLeft}</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 p-3">
            {booking.slots.map((candidate) => (
              <button
                key={candidate.starts_at}
                type="button"
                onClick={() => {
                  booking.selectSlot(candidate)
                  control.show(null)
                }}
                className={cn(
                  buttonVariants({
                    variant: candidate.starts_at === slot?.starts_at ? "default" : "outline",
                  }),
                  "h-auto min-h-11 flex-col gap-0 px-2 py-1.5 tabular-nums",
                )}
              >
                {timeOf(candidate.starts_at)}
                {booking.isShared && candidate.available_capacity <= LOW_CAPACITY && (
                  <span className="text-center text-micro whitespace-normal opacity-70">
                    {strings.placesLeft(candidate.available_capacity)}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

function GuestsField({ booking, control }: { booking: Booking; control: FieldControl }) {
  const strings = useBooking().strings.experiences

  return (
    <Popover open={control.open} onOpenChange={control.onOpenChange}>
      <PopoverTrigger asChild>
        <FieldButton
          label={strings.guests}
          placeholder={strings.addGuests}
          value={strings.guestCount(booking.guestCount)}
        />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 px-5 py-4 shadow-none">
        <Stepper
          label={strings.guests}
          value={booking.guestCount}
          onChange={booking.setGuestCount}
          min={1}
          max={booking.maxGuests}
        />
      </PopoverContent>
    </Popover>
  )
}

function BookingSummary({ booking, onShow }: { booking: Booking; onShow: (field: OpenField) => void }) {
  const strings = useBooking().strings.experiences
  const timeOf = useTimeLabel()
  const dayLabel = useDayLabel(booking.date)
  const { variant, slot, step, price } = booking
  if (!variant || !price) return null

  const summary = [
    strings.duration(variant.duration_minutes),
    dayLabel && slot && strings.at(dayLabel, timeOf(slot.starts_at)),
  ]
    .filter(Boolean)
    .join(" · ")
  const stepLabels = {
    date: strings.chooseDate,
    time: strings.chooseTime,
    ready: strings.addToCart,
  }

  const handleAction = () => {
    if (step === "ready") void booking.add()
    else onShow(step)
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="whitespace-nowrap tabular-nums">
        <span className="text-heading">{price.formatted}</span>
        <span className="text-small text-muted-foreground">
          {" "}
          {booking.isShared ? strings.perPerson : strings.perBooking}
        </span>
      </p>
      <p className="text-small text-muted-foreground tabular-nums">{summary}</p>
      <Button
        type="button"
        variant="default"
        className="mt-3 w-full"
        disabled={booking.isAdding}
        onClick={handleAction}
      >
        {booking.isAdding ? strings.adding : stepLabels[step]}
      </Button>
    </div>
  )
}

function ChoiceRow({
  selected,
  disabled = false,
  title,
  detail,
  trailing,
  onSelect,
}: {
  selected: boolean
  disabled?: boolean
  title: string
  detail?: string
  trailing?: string
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        "flex w-full items-center gap-3 border-b border-border px-4 py-3 text-left transition-colors duration-150 ease-out outline-none last:border-b-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-40",
        selected ? "bg-secondary" : "hover:bg-secondary/60",
      )}
    >
      <span className={cn("size-3 shrink-0 rounded-full border border-foreground", selected && "bg-foreground")} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-body">{title}</span>
        {detail && <span className="text-small text-muted-foreground">{detail}</span>}
      </span>
      {trailing && <span className="shrink-0 text-body tabular-nums">{trailing}</span>}
    </button>
  )
}

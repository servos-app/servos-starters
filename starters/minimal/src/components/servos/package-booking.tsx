import {
  appliedRange,
  calendarDate,
  completeRange,
  formatDay,
  formatDayRange,
  formatMoney,
  packageCheckIns,
  packageDayUnavailable,
  packageEarliestDate,
  toDateParam,
  usePackage,
  usePackageBooking,
  useServos,
  useVenueToday,
  type MoneyAmount,
  type PackageBooking,
  type PackageComponent,
  type PackageDetail,
  type PackageNextStep,
  type PackageOption,
  type PackageQuote,
} from "@servos/react"
import { useState, type ReactNode } from "react"
import type { DateRange } from "react-day-picker"
import { nb } from "react-day-picker/locale/nb"

import { useAddedHandler, useBooking } from "@/components/servos/booking-provider"
import { MobilePicker, PickerPage } from "@/components/servos/mobile-picker"
import { PackageComponentName } from "@/components/servos/package-component-name"
import { PackageServiceSlots, packageTimeId } from "@/components/servos/package-service-slots"
import { PriceLine } from "@/components/servos/price-line"
import { StepHeading } from "@/components/servos/step-heading"
import { Stepper } from "@/components/servos/stepper"
import { type PackageStrings } from "@/components/servos/strings/packages"
import { useIsMobile } from "@/components/servos/use-mobile"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { ChoiceCard } from "@/components/ui/choice-card"
import { FieldButton, FieldGroup } from "@/components/ui/field-button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

const CALENDAR_LOCALES = { en: undefined, nb }
const DAY_LABEL = { weekday: "short", day: "numeric", month: "short" } as const
const FULL_DAY_LABEL = { weekday: "long", day: "numeric", month: "long" } as const

type DatesChange = { checkInDate: string; checkOutDate: string }

export function PackageBooking({
  packageId,
  openCartOnAdd,
  onAdded,
  className,
}: {
  packageId: string
  openCartOnAdd?: boolean
  onAdded?: () => void
  className?: string
}) {
  const { servosPackage, error } = usePackage(packageId)

  if (error) return <CouldNotLoad className={className} />

  if (!servosPackage) {
    return (
      <div className={cn("flex flex-col gap-5", className)}>
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  return (
    <LoadedPackageBooking
      servosPackage={servosPackage}
      openCartOnAdd={openCartOnAdd}
      onAdded={onAdded}
      className={className}
    />
  )
}

function LoadedPackageBooking({
  servosPackage,
  openCartOnAdd,
  onAdded,
  className,
}: {
  servosPackage: PackageDetail
  openCartOnAdd?: boolean
  onAdded?: () => void
  className?: string
}) {
  const handleAdded = useAddedHandler({ openCartOnAdd, onAdded })
  const raw = usePackageBooking(servosPackage)
  const booking = { ...raw, addToCart: () => raw.addToCart().then(handleAdded) }
  const [datesOpen, setDatesOpen] = useState(false)

  return (
    <PackageBookingPanel
      booking={booking}
      datesOpen={datesOpen}
      onDatesOpenChange={setDatesOpen}
      className={className}
    />
  )
}

export function PackageBookingPanel({
  booking,
  datesOpen,
  onDatesOpenChange,
  className,
}: {
  booking: PackageBooking
  datesOpen: boolean
  onDatesOpenChange: (open: boolean) => void
  className?: string
}) {
  if (booking.closedReason) {
    return (
      <Alert className={className}>
        <AlertDescription>{booking.closedReason}.</AlertDescription>
      </Alert>
    )
  }

  if (booking.searchError && !booking.search) return <CouldNotLoad className={className} />

  if (booking.isSearching) {
    return (
      <div className={cn("flex flex-col gap-5", className)}>
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-10", className)}>
      <FieldGroup>
        {booking.asksForDay && <PackageDayField booking={booking} open={datesOpen} onOpenChange={onDatesOpenChange} />}
        {booking.isStay && <PackageDatesField booking={booking} open={datesOpen} onOpenChange={onDatesOpenChange} />}
        <PackageGuestsField booking={booking} />
      </FieldGroup>

      {booking.quoted ? (
        <PackageChoices booking={booking} onChooseDate={() => onDatesOpenChange(true)} />
      ) : (
        <StartingPrice booking={booking} onChooseDates={() => onDatesOpenChange(true)} />
      )}
    </div>
  )
}

function StartingPrice({ booking, onChooseDates }: { booking: PackageBooking; onChooseDates: () => void }) {
  const strings = useBooking().strings.packages
  const { servosPackage } = booking
  const range = servosPackage.price_range

  return (
    <div className="flex flex-col gap-5">
      {range ? (
        <PriceLine amount={range.min} from={range.from} unit={servosPackage.price_unit_label} />
      ) : (
        <p className="text-body">{servosPackage.price_label}</p>
      )}
      <Button type="button" variant="default" className="w-full" onClick={onChooseDates}>
        {strings.chooseDates}
      </Button>
    </div>
  )
}

function PackageDayField({
  booking,
  open,
  onOpenChange,
}: {
  booking: PackageBooking
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { locale } = useServos()
  const { strings: allStrings, language } = useBooking()
  const strings = allStrings.packages
  const isMobile = useIsMobile()
  const today = useVenueToday().date
  const selected = booking.checkInDate ? calendarDate(booking.checkInDate) : undefined
  const [draft, setDraft] = useState(selected)
  const closedDays = new Set(booking.closedDays)
  const field = {
    label: strings.date,
    placeholder: strings.addDate,
    value: booking.checkInDate ? formatDay(booking.checkInDate, locale, DAY_LABEL) : undefined,
  }
  const apply = (day: Date | undefined) => {
    if (!day) return
    booking.setDay(toDateParam(day))
    onOpenChange(false)
  }
  const calendarProps = {
    mode: "single" as const,
    weekStartsOn: 1 as const,
    showOutsideDays: false,
    locale: CALENDAR_LOCALES[language],
    disabled: [{ before: today }, (date: Date) => closedDays.has(toDateParam(date))],
    defaultMonth: selected ?? today,
  }

  if (isMobile) {
    return (
      <>
        <FieldButton {...field} onClick={() => onOpenChange(true)} />
        <MobilePicker open={open} onOpenChange={onOpenChange} title={strings.date}>
          <PickerPage
            title={strings.selectDate}
            description={draft ? formatDay(toDateParam(draft), locale, FULL_DAY_LABEL) : strings.dayOfVisit}
            actionDisabled={!draft}
            onAction={() => apply(draft)}
          >
            <Calendar
              {...calendarProps}
              selected={draft}
              onSelect={setDraft}
              numberOfMonths={12}
              hideNavigation
              classNames={{ root: "w-full", months: "flex flex-col gap-8" }}
              className="bg-background px-4 pt-0 pb-6"
            />
          </PickerPage>
        </MobilePicker>
      </>
    )
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <FieldButton {...field} />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar {...calendarProps} selected={selected} onSelect={apply} className="p-3 [--cell-size:2.5rem]" />
      </PopoverContent>
    </Popover>
  )
}

function PackageDatesField({
  booking,
  open,
  onOpenChange,
}: {
  booking: PackageBooking
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { locale } = useServos()
  const { strings: allStrings } = useBooking()
  const strings = allStrings.packages
  const isMobile = useIsMobile()
  const { checkInDate, checkOutDate } = booking
  const field = {
    label: strings.dates,
    placeholder: strings.addDates,
    value:
      checkInDate && checkOutDate && booking.nights !== undefined
        ? `${formatDayRange(checkInDate, checkOutDate, locale, DAY_LABEL)} · ${strings.nights(booking.nights)}`
        : undefined,
  }
  const apply = (changes: DatesChange) => {
    booking.setDates(changes)
    onOpenChange(false)
  }

  if (isMobile) {
    return (
      <>
        <FieldButton {...field} onClick={() => onOpenChange(true)} />
        <MobilePicker open={open} onOpenChange={onOpenChange} title={strings.selectDates}>
          <DatesPage booking={booking} onApply={apply} />
        </MobilePicker>
      </>
    )
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <FieldButton {...field} />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <DatesCalendar booking={booking} numberOfMonths={2} onComplete={apply} />
      </PopoverContent>
    </Popover>
  )
}

function DatesPage({ booking, onApply }: { booking: PackageBooking; onApply: (changes: DatesChange) => void }) {
  const strings = useBooking().strings.packages
  const [draft, setDraft] = useState<DateRange | undefined>(() => bookedRange(booking))
  const changes = datesChange(draft)

  return (
    <PickerPage
      title={strings.selectDates}
      description={datesHint(booking, draft, strings)}
      actionDisabled={!changes}
      onAction={() => changes && onApply(changes)}
    >
      <DatesCalendar
        booking={booking}
        numberOfMonths={12}
        draft={draft}
        onDraftChange={setDraft}
        hideNavigation
        classNames={{ root: "w-full", months: "flex flex-col gap-8" }}
        className="bg-background px-4 pt-0 pb-6"
      />
    </PickerPage>
  )
}

function DatesCalendar({
  booking,
  numberOfMonths,
  draft: controlledDraft,
  onDraftChange,
  onComplete,
  hideNavigation,
  classNames,
  className,
}: {
  booking: PackageBooking
  numberOfMonths: number
  draft?: DateRange
  onDraftChange?: (draft: DateRange | undefined) => void
  onComplete?: (changes: DatesChange) => void
  hideNavigation?: boolean
  classNames?: Record<string, string>
  className?: string
}) {
  const { strings, language } = useBooking()
  const today = useVenueToday().date
  const earliest = packageEarliestDate(booking.servosPackage, today)
  const [localDraft, setLocalDraft] = useState<DateRange | undefined>(() => bookedRange(booking))
  const draft = controlledDraft ?? localDraft
  const setDraft = onDraftChange ?? setLocalDraft
  const [month, setMonth] = useState(() => bookedRange(booking)?.from ?? earliest)
  const checkIn = draft?.from && !draft.to ? draft.from : undefined
  const checkIns = packageCheckIns(booking.servosPackage)

  return (
    <>
      <Calendar
        mode="range"
        min={1}
        weekStartsOn={1}
        showOutsideDays={false}
        locale={CALENDAR_LOCALES[language]}
        selected={draft}
        disabled={[{ before: earliest }, (date: Date) => packageDayUnavailable(checkIns, date, checkIn)]}
        onSelect={(range: DateRange | undefined, triggerDate: Date) => {
          const isComplete = Boolean(draft?.from && draft.to)
          const startsOver = isComplete || Boolean(checkIn && triggerDate <= checkIn)
          const next = startsOver ? { from: triggerDate, to: undefined } : range
          setDraft(next)

          const changes = datesChange(next)
          if (changes) onComplete?.(changes)
        }}
        numberOfMonths={numberOfMonths}
        month={month}
        onMonthChange={setMonth}
        hideNavigation={hideNavigation}
        classNames={classNames}
        className={className ?? "p-3 [--cell-size:2.5rem]"}
      />
      {!hideNavigation && (
        <p className="border-t border-border px-4 py-3 text-micro text-muted-foreground">
          {datesHint(booking, draft, strings.packages)}
        </p>
      )}
    </>
  )
}

function PackageGuestsField({ booking }: { booking: PackageBooking }) {
  const strings = useBooking().strings.packages
  const isMobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const [guests, setGuests] = useState(booking.guests ?? booking.minGuests)
  const field = {
    label: strings.guests,
    placeholder: strings.addGuests,
    value: booking.guests === undefined ? undefined : strings.guestCount(booking.guests),
  }
  const stepper = (
    <Stepper
      label={strings.guests}
      value={guests}
      onChange={setGuests}
      min={booking.minGuests}
      max={booking.maxGuests}
    />
  )
  const close = () => {
    setOpen(false)
    if (guests !== booking.guests) booking.setGuests(guests)
  }
  const show = () => {
    setGuests(booking.guests ?? booking.minGuests)
    setOpen(true)
  }

  if (isMobile) {
    return (
      <>
        <FieldButton {...field} onClick={show} />
        <MobilePicker open={open} onOpenChange={(next) => (next ? show() : close())} title={strings.guests}>
          <PickerPage title={strings.guests} description={strings.guestsHint} onAction={close}>
            <div className="px-4 pt-2">{stepper}</div>
          </PickerPage>
        </MobilePicker>
      </>
    )
  }

  return (
    <Popover open={open} onOpenChange={(next) => (next ? show() : close())}>
      <PopoverTrigger asChild>
        <FieldButton {...field} />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 px-5 py-4">
        {stepper}
      </PopoverContent>
    </Popover>
  )
}

function PackageChoices({ booking, onChooseDate }: { booking: PackageBooking; onChooseDate: () => void }) {
  const strings = useBooking().strings.packages
  const { room, quotes, servosPackage } = booking
  const firstQuote = quotes[0]
  const slotStart = booking.slotStartDate
  const slotEnd = booking.slotEndDate
  const pickStep = (room ? 1 : 0) + 1
  const includedStep = pickStep + booking.pickLists.length
  const extrasStep = includedStep + (booking.included.length > 0 ? 1 : 0)

  const timePicker = (component: PackageComponent, option: PackageOption | undefined, active: boolean) => {
    if (!slotStart || !slotEnd || !component.asks_for_time || !option) return undefined

    return (
      <PackageServiceSlots
        component={component}
        option={option}
        startDate={slotStart}
        endDate={slotEnd}
        seats={booking.seats(option)}
        showDay={!booking.asksForDay}
        value={active ? booking.slots[component.public_id] : undefined}
        onChange={(startsAt) => booking.setSlot(component, startsAt)}
      />
    )
  }

  return (
    <div className="flex flex-col gap-12">
      {room?.guest_picks ? (
        <section className="flex flex-col gap-5">
          <Step number={1} title={strings.room} hint={strings.chooseWhereYouStay} />
          <div role="radiogroup" className="flex flex-col border-t border-border">
            {quotes.map((quote) => (
              <ChoiceCard key={quote.option_id ?? "bundle"}>
                <input
                  type="radio"
                  name={`servos-package-room-${servosPackage.public_id}`}
                  className="sr-only"
                  value={quote.option_id ?? ""}
                  checked={quote.option_id === booking.roomOptionId}
                  disabled={!quote.available}
                  onChange={() => quote.option_id && booking.chooseRoom(quote.option_id)}
                />
                <RoomQuote quote={quote} />
              </ChoiceCard>
            ))}
          </div>
        </section>
      ) : room ? (
        <section className="flex flex-col gap-5">
          <Step number={1} title={strings.room} hint={strings.whereYouStay} />
          <div className="flex flex-col border-t border-border">
            {quotes.map((quote) => (
              <ChoiceCard key={quote.option_id ?? "bundle"} fixed>
                <RoomQuote quote={quote} />
              </ChoiceCard>
            ))}
          </div>
        </section>
      ) : (
        firstQuote?.reason && <p className="text-small text-muted-foreground">{firstQuote.reason}</p>
      )}

      {booking.pickLists.map((component, index) => (
        <section key={component.public_id} className="flex flex-col gap-5">
          <Step number={pickStep + index} title={component.name} hint={strings.chooseOne} />
          <div role="radiogroup" className="flex flex-col border-t border-border">
            {component.options.map((option) => {
              const isPicked = option.public_id === booking.picked(component)?.public_id

              return (
                <ChoiceCard key={option.public_id} open={isPicked} detail={timePicker(component, option, isPicked)}>
                  <input
                    type="radio"
                    name={`servos-package-pick-${component.public_id}`}
                    aria-label={option.name}
                    className="sr-only"
                    checked={isPicked}
                    onChange={() => booking.choose(component, option.public_id)}
                  />
                  <Thumbnail url={option.thumbnail_url} />
                  <span className="flex-1 text-body">{option.name}</span>
                </ChoiceCard>
              )
            })}
          </div>
        </section>
      ))}

      {booking.included.length > 0 && (
        <section className="flex flex-col gap-5">
          <Step number={includedStep} title={strings.included} hint={strings.alreadyInPrice} />
          <div className="flex flex-col border-t border-border">
            {booking.included.map(({ component, copies }) => (
              <ChoiceCard
                key={component.public_id}
                fixed
                open
                detail={copyDetails(component.name, copies, strings, (copy) =>
                  timePicker(copy, booking.picked(copy), true),
                )}
              >
                <Thumbnail url={component.thumbnail_url} />
                <span className="flex flex-1 flex-col gap-1">
                  <span className="text-body">
                    <PackageComponentName count={copies.length} name={component.name} />
                  </span>
                  <span className="text-small text-muted-foreground">
                    {booking.picked(component)?.starts_label ?? quantityLabel(component, strings)}
                  </span>
                </span>
              </ChoiceCard>
            ))}
          </div>
        </section>
      )}

      {booking.extras.length > 0 && (
        <section className="flex flex-col gap-5">
          <Step number={extrasStep} title={strings.extras} hint={strings.addToYourTrip} />
          <div className="flex flex-col border-t border-border">
            {booking.extras.map((component) => {
              const extra = booking.extra(component)
              const booked = extra?.booked ?? false
              const unitPrice = booking.picked(component)?.price

              return (
                <ChoiceCard
                  key={component.public_id}
                  open={booked}
                  detail={component.guest_picks ? undefined : timePicker(component, booking.picked(component), booked)}
                >
                  <input
                    type="checkbox"
                    aria-label={component.name}
                    className="sr-only"
                    checked={booked}
                    disabled={Boolean(extra?.reason)}
                    onChange={(event) => booking.toggleExtra(component, event.target.checked)}
                  />
                  <Thumbnail url={component.thumbnail_url} />
                  <span className="flex flex-1 flex-col gap-1">
                    <span className="text-body">{component.name}</span>
                    <span className="text-small text-muted-foreground">
                      {extra?.reason ?? `${unitPrice?.formatted ?? ""} ${quantityLabel(component, strings)}`}
                    </span>
                  </span>
                  {extra?.price && (
                    <span className="text-body whitespace-nowrap tabular-nums">
                      + <Price money={extra.price} />
                    </span>
                  )}
                </ChoiceCard>
              )
            })}
          </div>
        </section>
      )}

      {booking.error && (
        <Alert variant="destructive" className="text-small">
          <AlertDescription>{booking.error.message}</AlertDescription>
        </Alert>
      )}

      <PackageFooter booking={booking} onChooseDate={onChooseDate} />
    </div>
  )
}

function copyDetails(
  name: string,
  copies: PackageComponent[],
  strings: PackageStrings,
  detail: (component: PackageComponent) => ReactNode,
) {
  const details = copies.flatMap((copy, index) => {
    const node = detail(copy)
    if (!node) return []

    return (
      <div key={copy.public_id} className="flex flex-col gap-3">
        {copies.length > 1 && (
          <p className="text-micro text-muted-foreground">{strings.copyOf(name, index + 1, copies.length)}</p>
        )}
        {node}
      </div>
    )
  })

  return details.length > 0 ? <div className="flex flex-col gap-6">{details}</div> : undefined
}

function Price({ money }: { money: MoneyAmount }) {
  const { locale } = useServos()

  return <>{formatMoney(money, locale)}</>
}

function quantityLabel(component: PackageComponent, strings: PackageStrings) {
  return strings.quantity[component.quantity_rule] || strings.perStay
}

function nextStepLabel(step: PackageNextStep | undefined, strings: PackageStrings) {
  const labels: Record<PackageNextStep, string> = {
    add: strings.addToCart,
    "choose-date": strings.chooseADate,
    "choose-time": strings.chooseATime,
    unavailable: strings.notAvailable,
  }
  return labels[step ?? "unavailable"]
}

function PackageFooter({ booking, onChooseDate }: { booking: PackageBooking; onChooseDate: () => void }) {
  const strings = useBooking().strings.packages
  const { chosen, total, guests, nextStep, untimedComponent, isAdding } = booking
  const act = () => {
    if (nextStep === "choose-date") return onChooseDate()
    if (nextStep === "choose-time" && untimedComponent) {
      document.getElementById(packageTimeId(untimedComponent))?.scrollIntoView({ behavior: "smooth", block: "center" })
      return
    }
    void booking.addToCart()
  }

  return (
    <div className="sticky bottom-0 z-10 flex flex-col gap-4 border-t border-border bg-background py-5">
      {total && guests !== undefined ? (
        <p className="flex items-baseline justify-between gap-4 tabular-nums">
          <span className="text-small text-muted-foreground">{strings.guestCount(guests)}</span>
          <span className={cn("transition-opacity duration-200 ease-out", booking.isRequoting && "opacity-50")}>
            {chosen?.from && <span className="text-small text-muted-foreground">{strings.from} </span>}
            <span className="text-heading whitespace-nowrap">
              <Price money={total} />
            </span>
          </span>
        </p>
      ) : null}
      <Button
        type="button"
        variant="default"
        disabled={!chosen || isAdding || booking.isRequoting}
        onClick={act}
        className="w-full"
      >
        {isAdding ? strings.adding : nextStepLabel(nextStep, strings)}
      </Button>
    </div>
  )
}

function RoomQuote({ quote }: { quote: PackageQuote }) {
  const strings = useBooking().strings.packages
  const room = quote.option

  return (
    <>
      <Thumbnail url={room?.thumbnail_url} large />
      <span className="flex flex-1 flex-col gap-1">
        <span className="text-body">{room?.name}</span>
        <span className="text-small text-muted-foreground">
          {quote.available ? room?.capacity && strings.upToGuests(room.capacity) : quote.reason}
        </span>
      </span>
      {quote.total && (
        <span className="text-body whitespace-nowrap tabular-nums">
          {quote.from && <span className="text-small text-muted-foreground">{strings.from} </span>}
          <Price money={quote.total} />
        </span>
      )}
    </>
  )
}

/** A step heading with its number in small type above it. */
function Step({ number, title, hint }: { number: number; title: string; hint: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span aria-hidden className="text-micro text-muted-foreground tabular-nums">
        {String(number).padStart(2, "0")}
      </span>
      <StepHeading title={title} hint={hint} />
    </div>
  )
}

function CouldNotLoad({ className }: { className?: string }) {
  const strings = useBooking().strings.packages

  return (
    <Alert variant="destructive" className={className}>
      <AlertDescription>{strings.couldNotLoad}</AlertDescription>
    </Alert>
  )
}

function Thumbnail({ url, large = false }: { url?: string | null; large?: boolean }) {
  if (!url) return null

  return (
    <img
      src={url}
      alt=""
      loading="lazy"
      className={cn("shrink-0 object-cover", large ? "aspect-4/3 w-20" : "size-12")}
    />
  )
}

function bookedRange(booking: PackageBooking) {
  return appliedRange({
    checkIn: booking.checkInDate,
    checkOut: booking.checkOutDate,
    adults: 0,
    children: 0,
    infants: 0,
  })
}

function datesChange(range: DateRange | undefined): DatesChange | null {
  const changes = completeRange(range)
  return changes ? { checkInDate: changes.checkIn, checkOutDate: changes.checkOut } : null
}

function datesHint(
  booking: PackageBooking,
  draft: DateRange | undefined,
  strings: { chooseCheckIn: string; chooseCheckOut: (nightsMin: number) => string },
) {
  if (!draft?.from || draft.to) return strings.chooseCheckIn
  const checkIn = packageCheckIns(booking.servosPackage).get(toDateParam(draft.from))
  return strings.chooseCheckOut(checkIn?.min_nights ?? 1)
}

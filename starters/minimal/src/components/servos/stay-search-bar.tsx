import {
  ADULT_AGE,
  appliedRange,
  completeRange,
  formatDayRange,
  INFANT_MAX_AGE,
  useServos,
  useStayDates,
  useStayGuests,
  useVenueToday,
  type StaySearchParams,
} from "@servos/react"
import { Search } from "lucide-react"
import { useReducedMotion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import type { DateRange } from "react-day-picker"
import { nb } from "react-day-picker/locale/nb"

import { useBooking } from "@/components/servos/booking-provider"
import { MobilePicker, PICKER_DRAWER, PickerCloseButton, PickerPage } from "@/components/servos/mobile-picker"
import { PushPane } from "@/components/servos/push-pane"
import { pressable } from "@/components/servos/shared"
import { guestsLabel, stayCalendarProps, stayDatesHint, stayDatesLabel } from "@/components/servos/stay-labels"
import { Stepper } from "@/components/servos/stepper"
import { useMediaQuery } from "@/components/servos/use-media-query"
import { useIsMobile } from "@/components/servos/use-mobile"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer"
import { FieldButton, FieldGroup } from "@/components/ui/field-button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

const CALENDAR_LOCALES = { en: undefined, nb }
const SOLD_OUT_CLASS_NAMES = { soldOut: "[&>button]:line-through" }
const PICKER_MONTHS = 12
const MONTHS_PER_LOAD = 3
const COMPACT_QUERY = "(max-width: 639px)"

type SearchPage = "dates" | "guests"
type ApplySearch = (changes: Partial<StaySearchParams>) => void

export function StaySearchBar({
  value,
  maxGuests,
  accommodationId,
  stacked = false,
  submitLabel,
  onSubmit,
  datesOpen,
  onDatesOpenChange,
  onSearch,
}: {
  value: StaySearchParams
  maxGuests: number
  accommodationId?: string
  stacked?: boolean
  submitLabel?: string
  onSubmit?: () => void
  datesOpen: boolean
  onDatesOpenChange: (open: boolean) => void
  onSearch: ApplySearch
}) {
  const { locale } = useServos()
  const { strings } = useBooking()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const isCompact = useMediaQuery(COMPACT_QUERY)
  const opensInDrawer = !stacked && isCompact

  return (
    <>
      {!stacked && (
        <>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={cn(
              "flex w-full items-center justify-between gap-4 border-b border-input pb-3 text-left text-small outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:hidden",
              pressable,
            )}
          >
            <span className="truncate tabular-nums">
              {value.checkIn && value.checkOut
                ? formatDayRange(value.checkIn, value.checkOut, locale, {
                    day: "numeric",
                    month: "short",
                  })
                : strings.search.addDates}
              <span className="text-muted-foreground">
                {" · "}
                {guestsLabel(value, strings.search)}
              </span>
            </span>
            <span className="flex size-10.5 shrink-0 items-center justify-center rounded-full border border-foreground">
              <Search className="size-4" />
            </span>
          </button>

          <StaySearchDrawer
            open={drawerOpen || (opensInDrawer && datesOpen)}
            onOpenChange={(open) => {
              setDrawerOpen(open)
              if (!open) onDatesOpenChange(false)
            }}
            value={value}
            maxGuests={maxGuests}
            accommodationId={accommodationId}
            submitLabel={submitLabel ?? strings.search.showStays}
            onSubmit={() => {
              setDrawerOpen(false)
              onSubmit?.()
            }}
            datesOpen={opensInDrawer && datesOpen}
            onDatesOpenChange={(open) => {
              if (open) return onDatesOpenChange(true)

              setDrawerOpen(true)
              onDatesOpenChange(false)
            }}
            onSearch={onSearch}
          />
        </>
      )}
      <StaySearchFields
        value={value}
        maxGuests={maxGuests}
        accommodationId={accommodationId}
        stacked={stacked}
        submitLabel={submitLabel}
        onSubmit={onSubmit}
        datesOpen={datesOpen && !opensInDrawer}
        onDatesOpenChange={onDatesOpenChange}
        onSearch={onSearch}
      />
    </>
  )
}

function StaySearchDrawer({
  open,
  onOpenChange,
  value,
  maxGuests,
  accommodationId,
  submitLabel,
  onSubmit,
  datesOpen,
  onDatesOpenChange,
  onSearch,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  value: StaySearchParams
  maxGuests: number
  accommodationId?: string
  submitLabel: string
  onSubmit: () => void
  datesOpen: boolean
  onDatesOpenChange: (open: boolean) => void
  onSearch: ApplySearch
}) {
  const reduceMotion = useReducedMotion()
  const [guestsOpen, setGuestsOpen] = useState(false)
  const [shown, setShown] = useState<SearchPage>("dates")
  const page = openPageOf(datesOpen, guestsOpen)
  const isPaged = page !== null
  const openPage = (next: SearchPage) => {
    setShown(next)
    if (next === "dates") onDatesOpenChange(true)
    else setGuestsOpen(true)
  }
  const closePage = () => {
    setGuestsOpen(false)
    if (datesOpen) onDatesOpenChange(false)
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (!next) setGuestsOpen(false)
        onOpenChange(next)
      }}
    >
      <DrawerContent className={PICKER_DRAWER}>
        <div className="relative h-dvh overflow-hidden">
          <PushPane
            inert={isPaged}
            animate={overviewMotion(isPaged, Boolean(reduceMotion))}
            className="absolute inset-0 flex flex-col"
          >
            <StaySearchOverview value={value} submitLabel={submitLabel} onSubmit={onSubmit} onOpenPage={openPage} />
          </PushPane>

          <PushPane
            inert={!isPaged}
            animate={pageMotion(isPaged, Boolean(reduceMotion))}
            className="absolute inset-0 flex flex-col bg-popover"
          >
            <StaySearchPage
              page={page ?? shown}
              enabled={page === "dates"}
              value={value}
              maxGuests={maxGuests}
              accommodationId={accommodationId}
              onSearch={onSearch}
              onClose={closePage}
            />
          </PushPane>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

function openPageOf(datesOpen: boolean, guestsOpen: boolean): SearchPage | null {
  if (datesOpen) return "dates"
  return guestsOpen ? "guests" : null
}

function overviewMotion(isPaged: boolean, reduceMotion: boolean) {
  const opacity = isPaged ? 0 : 1
  return reduceMotion ? { opacity } : { x: isPaged ? "-30%" : "0%", opacity }
}

function pageMotion(isPaged: boolean, reduceMotion: boolean) {
  return reduceMotion ? { opacity: isPaged ? 1 : 0 } : { x: isPaged ? "0%" : "100%" }
}

function StaySearchOverview({
  value,
  submitLabel,
  onSubmit,
  onOpenPage,
}: {
  value: StaySearchParams
  submitLabel: string
  onSubmit: () => void
  onOpenPage: (page: SearchPage) => void
}) {
  const { locale } = useServos()
  const { strings } = useBooking()

  return (
    <>
      <div className="flex flex-1 flex-col gap-8 px-gutter pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <DrawerTitle>{strings.search.yourStay}</DrawerTitle>
            <DrawerDescription>{strings.search.yourStayDescription}</DrawerDescription>
          </div>
          <PickerCloseButton />
        </div>
        <FieldGroup>
          <FieldButton
            label={strings.search.dates}
            placeholder={strings.search.datesPlaceholder}
            value={stayDatesLabel(value, locale, strings.search)}
            onClick={() => onOpenPage("dates")}
          />
          <FieldButton
            label={strings.search.guests}
            placeholder={strings.search.guestsPlaceholder}
            value={guestsLabel(value, strings.search)}
            onClick={() => onOpenPage("guests")}
          />
        </FieldGroup>
      </div>
      <div className="shrink-0 border-t px-gutter pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button type="button" variant="outline" className="w-full" onClick={onSubmit}>
          {submitLabel}
        </Button>
      </div>
    </>
  )
}

function StaySearchPage({
  page,
  enabled,
  value,
  maxGuests,
  accommodationId,
  onSearch,
  onClose,
}: {
  page: SearchPage
  enabled: boolean
  value: StaySearchParams
  maxGuests: number
  accommodationId?: string
  onSearch: ApplySearch
  onClose: () => void
}) {
  const strings = useBooking().strings.search

  if (page === "dates") {
    return (
      <StayDatesPage
        key={`${value.checkIn}:${value.checkOut}`}
        value={value}
        accommodationId={accommodationId}
        enabled={enabled}
        backLabel={strings.yourStay}
        onBack={onClose}
        onApply={(changes) => {
          onSearch(changes)
          onClose()
        }}
      />
    )
  }

  return (
    <StayGuestsPage
      key={`${value.adults}:${value.children}:${value.infants}`}
      value={value}
      maxGuests={maxGuests}
      backLabel={strings.yourStay}
      onBack={onClose}
      onApply={(changes) => {
        if (changes) onSearch(changes)
        onClose()
      }}
    />
  )
}

function StaySearchFields({
  value,
  maxGuests,
  accommodationId,
  stacked,
  submitLabel,
  onSubmit,
  datesOpen,
  onDatesOpenChange,
  onSearch,
}: {
  value: StaySearchParams
  maxGuests: number
  accommodationId?: string
  stacked: boolean
  submitLabel?: string
  onSubmit?: () => void
  datesOpen: boolean
  onDatesOpenChange: (open: boolean) => void
  onSearch: (changes: Partial<StaySearchParams>) => void
}) {
  return (
    <FieldGroup
      className={cn(
        !stacked && "hidden sm:grid sm:items-end",
        !stacked && (submitLabel ? "sm:grid-cols-[2fr_1fr_1fr]" : "sm:grid-cols-[2fr_1fr]"),
      )}
    >
      <StayDatesField
        key={`${value.checkIn}:${value.checkOut}`}
        value={value}
        accommodationId={accommodationId}
        open={datesOpen}
        onOpenChange={onDatesOpenChange}
        onSearch={onSearch}
      />
      <StayGuestsField
        key={`${value.adults}:${value.children}:${value.infants}`}
        value={value}
        maxGuests={maxGuests}
        onSearch={onSearch}
      />
      {submitLabel && (
        <div className="flex items-end">
          <Button type="button" variant="outline" className="w-full" onClick={onSubmit}>
            {submitLabel}
          </Button>
        </div>
      )}
    </FieldGroup>
  )
}

function StayDatesField({
  value,
  accommodationId,
  open,
  onOpenChange,
  onSearch,
}: {
  value: StaySearchParams
  accommodationId?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onSearch: ApplySearch
}) {
  const { locale } = useServos()
  const { strings, language } = useBooking()
  const isMobile = useIsMobile()
  const today = useVenueToday().date
  const [month, setMonth] = useState(() => appliedRange(value)?.from ?? today)
  const dates = useStayDates({
    value,
    accommodationId,
    enabled: open && !isMobile,
    month,
    monthCount: 2,
    loadsAhead: 0,
  })
  const field = {
    label: strings.search.dates,
    placeholder: strings.search.datesPlaceholder,
    value: stayDatesLabel(value, locale, strings.search),
  }

  if (isMobile) {
    return (
      <>
        <FieldButton {...field} onClick={() => onOpenChange(true)} />
        <MobilePicker open={open} onOpenChange={onOpenChange} title={strings.search.selectDates}>
          <StayDatesPage
            value={value}
            accommodationId={accommodationId}
            enabled={open}
            onApply={(changes) => {
              onSearch(changes)
              onOpenChange(false)
            }}
          />
        </MobilePicker>
      </>
    )
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) dates.reset()
        onOpenChange(next)
      }}
    >
      <PopoverTrigger asChild>
        <FieldButton {...field} />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          {...stayCalendarProps(dates)}
          locale={CALENDAR_LOCALES[language]}
          modifiersClassNames={SOLD_OUT_CLASS_NAMES}
          onSelect={(range: DateRange | undefined, triggerDate: Date) => {
            const changes = completeRange(dates.select(range, triggerDate))
            if (!changes) return

            onSearch(changes)
            onOpenChange(false)
          }}
          numberOfMonths={2}
          month={month}
          onMonthChange={setMonth}
          className="p-5 [--cell-size:2.5rem]"
        />
        <p className="border-t px-5 py-3 text-micro text-muted-foreground">{stayDatesHint(dates, strings.search)}</p>
      </PopoverContent>
    </Popover>
  )
}

function StayDatesPage({
  value,
  accommodationId,
  enabled,
  backLabel,
  onBack,
  onApply,
}: {
  value: StaySearchParams
  accommodationId?: string
  enabled: boolean
  backLabel?: string
  onBack?: () => void
  onApply: (changes: Partial<StaySearchParams>) => void
}) {
  const { strings: allStrings, language } = useBooking()
  const strings = allStrings.search
  const [firstMonth] = useState(useVenueToday().date)
  const [loadsAhead, setLoadsAhead] = useState(1)
  const dates = useStayDates({
    value,
    accommodationId,
    enabled,
    month: firstMonth,
    monthCount: MONTHS_PER_LOAD,
    loadsAhead,
  })
  const changes = completeRange(dates.draft)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const body = bodyRef.current
    const month = body?.querySelector('[data-selected="true"]')?.closest(".rdp-month")
    if (!enabled || !body || !month) return

    body.scrollTop += month.getBoundingClientRect().top - body.getBoundingClientRect().top
  }, [enabled])

  return (
    <PickerPage
      bodyRef={bodyRef}
      title={strings.selectDates}
      description={stayDatesHint(dates, strings)}
      backLabel={backLabel}
      onBack={onBack}
      onScroll={() => setLoadsAhead(2)}
      actionDisabled={!changes}
      onAction={() => changes && onApply(changes)}
    >
      <Calendar
        {...stayCalendarProps(dates)}
        locale={CALENDAR_LOCALES[language]}
        modifiersClassNames={SOLD_OUT_CLASS_NAMES}
        onSelect={dates.select}
        hideNavigation
        numberOfMonths={PICKER_MONTHS}
        month={firstMonth}
        classNames={{ root: "w-full", months: "flex flex-col gap-8" }}
        className="bg-transparent px-gutter pt-0 pb-8"
      />
    </PickerPage>
  )
}

function StayGuestsField({
  value,
  maxGuests,
  onSearch,
}: {
  value: StaySearchParams
  maxGuests: number
  onSearch: ApplySearch
}) {
  const strings = useBooking().strings.search
  const isMobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const guests = useStayGuests(value, maxGuests)
  const field = {
    label: strings.guests,
    placeholder: strings.guestsPlaceholder,
    value: guestsLabel(guests, strings),
  }

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next && guests.changes) onSearch(guests.changes)
  }

  if (isMobile) {
    return (
      <>
        <FieldButton {...field} onClick={() => setOpen(true)} />
        <MobilePicker open={open} onOpenChange={setOpen} title={strings.guests}>
          <StayGuestsPage
            key={String(open)}
            value={value}
            maxGuests={maxGuests}
            onApply={(changes) => {
              if (changes) onSearch(changes)
              setOpen(false)
            }}
          />
        </MobilePicker>
      </>
    )
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <FieldButton {...field} />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 divide-y px-5 py-5">
        <GuestSteppers guests={guests} />
      </PopoverContent>
    </Popover>
  )
}

function StayGuestsPage({
  value,
  maxGuests,
  backLabel,
  onBack,
  onApply,
}: {
  value: StaySearchParams
  maxGuests: number
  backLabel?: string
  onBack?: () => void
  onApply: (changes: Partial<StaySearchParams> | null) => void
}) {
  const strings = useBooking().strings.search
  const guests = useStayGuests(value, maxGuests)

  return (
    <PickerPage
      title={strings.guests}
      description={strings.guestsDescription}
      backLabel={backLabel}
      onBack={onBack}
      onAction={() => onApply(guests.changes)}
    >
      <div className="divide-y px-gutter pt-2">
        <GuestSteppers guests={guests} />
      </div>
    </PickerPage>
  )
}

function GuestSteppers({ guests }: { guests: ReturnType<typeof useStayGuests> }) {
  const strings = useBooking().strings.search

  return (
    <>
      <Stepper label={strings.adults} hint={strings.adultsHint(ADULT_AGE)} {...guests.fields.adults} />
      <Stepper
        label={strings.children}
        hint={strings.childrenHint(INFANT_MAX_AGE + 1, ADULT_AGE - 1)}
        {...guests.fields.children}
      />
      <Stepper label={strings.infants} hint={strings.infantsHint(INFANT_MAX_AGE)} {...guests.fields.infants} />
    </>
  )
}

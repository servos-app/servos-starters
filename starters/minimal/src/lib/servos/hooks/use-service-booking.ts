import { useState } from "react"
import { endOfMonth, format, startOfMonth } from "date-fns"
import { DATE_PARAM_FORMAT } from "../lib/dates"
import { useServos } from "../provider"
import type { Service, ServiceSlot } from "../types"
import { useServiceAvailability } from "./use-service-availability"
import { useCartAction } from "./use-cart-action"
import { useVenueToday } from "./use-venue-today"

export type ServiceBookingStep = "date" | "time" | "ready"

export function useServiceBooking(
  service: Service,
  {
    openCartOnAdd = true,
    range,
    initialGuestCount = 1,
    initialVariantId,
    onAdded,
  }: {
    openCartOnAdd?: boolean
    range?: { startDate: string; endDate: string }
    initialGuestCount?: number
    initialVariantId?: string
    onAdded?: () => void
  } = {},
) {
  const { strings, addItem } = useServos()
  const action = useCartAction({ openCartOnAdd, onAdded })
  const variants = service.service_variants
  const [variantId, setVariantId] = useState(
    () =>
      variants.find((candidate) => candidate.public_id === initialVariantId)?.public_id ??
      variants[0]?.public_id,
  )
  const [resourceId, setResourceId] = useState<string | null>(null)
  const today = useVenueToday().date
  const [month, setMonth] = useState(today)
  const [date, setDate] = useState<Date | null>(null)
  const [slot, setSlot] = useState<ServiceSlot | null>(null)
  const [guestCount, setGuestCount] = useState(initialGuestCount)

  const variant = variants.find((candidate) => candidate.public_id === variantId)
  const resource = service.resources.find((candidate) => candidate.public_id === resourceId)
  const isShared = service.booking_mode === "shared"
  const showsStaff = service.allow_customer_resource_preference && service.resources.length > 0

  const monthStart = startOfMonth(month)
  const availability = useServiceAvailability({
    serviceId: service.public_id,
    variantId,
    startDate:
      range?.startDate ?? format(monthStart < today ? today : monthStart, DATE_PARAM_FORMAT),
    endDate: range?.endDate ?? format(endOfMonth(month), DATE_PARAM_FORMAT),
    resourceId: resourceId ?? undefined,
    enabled: Boolean(range) || endOfMonth(month) >= today,
  })

  const slotsOnDate = (key: string) =>
    availability.dates
      ?.find((candidate) => candidate.date === key)
      ?.slots.filter((candidate) => candidate.available) ?? []

  const slotsOn = (day: Date) => slotsOnDate(format(day, DATE_PARAM_FORMAT))

  const clearSlot = () => setSlot(null)

  const add = () => {
    if (!variantId || !slot) return Promise.resolve(false)

    return action
      .run(() =>
        addItem({
          type: "booking",
          attributes: {
            service_id: service.public_id,
            service_variant_id: variantId,
            starts_at: slot.starts_at,
            guest_count: isShared ? guestCount : 1,
            preferred_staff_resource_id: resourceId ?? undefined,
          },
        }),
      )
      .then((added) => {
        if (added) setSlot(null)
        return added
      })
  }

  const step: ServiceBookingStep = !date ? "date" : !slot ? "time" : "ready"

  return {
    variants,
    variant,
    selectVariant: (id: string) => {
      setVariantId(id)
      clearSlot()
    },
    showsStaff,
    resources: service.resources,
    resource,
    selectResource: (id: string | null) => {
      setResourceId(id)
      clearSlot()
    },
    month,
    setMonth,
    date,
    selectDate: (next: Date) => {
      setDate(next)
      clearSlot()
    },
    isDayAvailable: (day: Date) => slotsOn(day).length > 0,
    slots: date ? slotsOn(date) : [],
    slotsOnDate,
    clearSlot,
    slot,
    selectSlot: (next: ServiceSlot) => {
      setSlot(next)
      setGuestCount((count) => Math.min(count, Math.max(1, next.available_capacity)))
    },
    isShared,
    guestCount,
    setGuestCount,
    maxGuests: slot?.available_capacity ?? variant?.capacity ?? service.capacity,
    /** The chosen slot's price after pricing rules, the variant's listed price until a slot is chosen. */
    price: slot?.price ?? variant?.price,
    isLoadingSlots: availability.isLoading,
    isAdding: action.isAdding,
    error: action.error ?? (availability.error ? strings.experiences.couldNotLoadTimes : undefined),
    step,
    add,
  }
}

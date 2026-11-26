import { useEffect, useState } from "react"
import { packageComponentGroups } from "../package-components"
import { useServos } from "../provider"
import type {
  PackageBookingRole,
  PackageComponent,
  PackageDetail,
  PackageOption,
  PackageSearch,
  PackageSearchParams,
} from "../types"
import { useCartAction } from "./use-cart-action"
import { useResource } from "./use-resource"

type SearchParams = Omit<PackageSearchParams, "packageId">

function answeredParams(search: PackageSearch): SearchParams {
  return {
    checkInDate: search.check_in_date ?? undefined,
    checkOutDate: search.check_out_date ?? undefined,
    guests: search.guests,
    choices: search.choices,
    extraComponentIds: search.extra_component_ids,
    slots: search.slots,
  }
}

function withoutKey(record: Record<string, string> = {}, key: string) {
  return Object.fromEntries(Object.entries(record).filter(([other]) => other !== key))
}

export function usePackageBooking(
  servosPackage: PackageDetail,
  {
    openCartOnAdd = true,
    onAdded,
    initialCheckInDate,
    initialCheckOutDate,
  }: {
    openCartOnAdd?: boolean
    onAdded?: () => void
    initialCheckInDate?: string
    initialCheckOutDate?: string
  } = {},
) {
  const { client, addPackage } = useServos()
  const action = useCartAction({ openCartOnAdd, onAdded })
  const [params, setParams] = useState<SearchParams>({
    checkInDate: initialCheckInDate,
    checkOutDate: initialCheckOutDate,
  })
  const [loaded, setLoaded] = useState<{ params: SearchParams; search?: PackageSearch; error?: Error }>()

  useEffect(() => {
    let cancelled = false
    client
      .packageSearch({ packageId: servosPackage.public_id, ...params })
      .then((search) => {
        if (!cancelled) setLoaded({ params, search })
      })
      .catch((error: Error) => {
        if (!cancelled) setLoaded({ params, error })
      })
    return () => {
      cancelled = true
    }
  }, [client, servosPackage.public_id, params])

  const closedDaysQuery = { packageId: servosPackage.public_id, guests: params.guests, choices: params.choices }
  const closedDays = useResource(
    servosPackage.asks_for_day ? `package-closed-days:${JSON.stringify(closedDaysQuery)}` : null,
    (servosClient) => servosClient.packageClosedDays(closedDaysQuery),
  )

  const current = loaded?.params === params ? loaded : undefined
  const [shown, setShown] = useState<PackageSearch>()
  if (current?.search && current.search !== shown) setShown(current.search)
  const search = current?.search ?? shown
  const isRequoting = !current && Boolean(shown)

  // Each change starts from what the server booked for the last answer, so an
  // extra or a time it dropped stays dropped, like the booking site.
  const update = (changes: (base: SearchParams) => SearchParams) =>
    setParams((previous) => {
      const base = loaded?.params === previous && loaded.search ? answeredParams(loaded.search) : previous
      return { ...base, ...changes(base) }
    })
  const apply = (changes: SearchParams) => update(() => ({ slots: {}, ...changes }))

  const components = servosPackage.components
  const withRole = (role: PackageBookingRole) => components.filter((component) => component.booking_role === role)
  const pickIds = new Set(search?.pick_component_ids)
  const room = withRole("room")[0]

  const choose = (component: PackageComponent, optionId: string) =>
    update((base) => ({
      choices: { ...base.choices, [component.public_id]: optionId },
      slots: withoutKey(base.slots, component.public_id),
    }))

  const toggleExtra = (component: PackageComponent, on: boolean) =>
    update((base) => {
      const ids = (base.extraComponentIds ?? []).filter((id) => id !== component.public_id)
      return { extraComponentIds: on ? [...ids, component.public_id] : ids }
    })

  const setSlot = (component: PackageComponent, startsAt: string | undefined) =>
    update((base) => ({
      slots: startsAt
        ? { ...base.slots, [component.public_id]: startsAt }
        : withoutKey(base.slots, component.public_id),
    }))

  const addToCart = () => {
    if (!search || isRequoting || search.next_step !== "add") return Promise.resolve(false)

    return action.run(() =>
      addPackage({
        package_id: servosPackage.public_id,
        check_in_date: search.check_in_date ?? undefined,
        check_out_date: search.check_out_date ?? undefined,
        guests: search.guests,
        choices: search.choices,
        extra_component_ids: search.extra_component_ids,
        slots: search.slots,
      }),
    )
  }

  return {
    servosPackage,
    isStay: servosPackage.kind === "stay",
    asksForDay: servosPackage.asks_for_day,
    closedReason: servosPackage.closed_reason ?? undefined,
    minGuests: servosPackage.smallest_party,
    maxGuests: servosPackage.largest_party,
    search,
    searchError: current?.error,
    isSearching: !current && !shown,
    isRequoting,
    checkInDate: search?.check_in_date ?? undefined,
    checkOutDate: search?.check_out_date ?? undefined,
    nights: search?.nights ?? undefined,
    guests: search?.guests,
    closedDays: closedDays.data ?? [],
    setDates: (dates: { checkInDate: string; checkOutDate: string }) => apply(dates),
    setDay: (day: string) => apply({ checkInDate: day, checkOutDate: undefined }),
    setGuests: (guests: number) => apply({ guests }),
    quoted: Boolean(search?.quotes),
    quotes: search?.quotes ?? [],
    chosen: search?.chosen_quote ?? undefined,
    room,
    roomOptionId: search?.chosen_quote?.option_id ?? undefined,
    chooseRoom: (optionId: string) => room && choose(room, optionId),
    included: packageComponentGroups(servosPackage).filter(({ component }) => component.booking_role === "included"),
    extras: withRole("extra"),
    pickLists: components.filter((component) => pickIds.has(component.public_id)),
    picked: (component: PackageComponent): PackageOption | undefined =>
      component.options.find((option) => option.public_id === search?.picks[component.public_id]),
    choose,
    extra: (component: PackageComponent) => search?.extras.find((extra) => extra.component_id === component.public_id),
    toggleExtra,
    slots: search?.slots ?? {},
    setSlot,
    slotStartDate: search?.service_starts_on ?? undefined,
    slotEndDate: search?.service_ends_on ?? undefined,
    seats: (option: PackageOption) => search?.seats[option.public_id],
    nextStep: search?.next_step,
    untimedComponent: components.find((component) => component.public_id === search?.untimed_component_id),
    total: search?.total ?? undefined,
    addToCart,
    isAdding: action.isAdding,
    error: action.error,
  }
}

export type PackageBooking = ReturnType<typeof usePackageBooking>

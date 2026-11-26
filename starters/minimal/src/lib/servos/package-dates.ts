import { differenceInCalendarDays, parseISO } from "date-fns"
import { toDateParam } from "./hooks/use-stay-dates"
import type { PackageCheckIn, PackageDetail } from "./types"

export type PackageCheckIns = Map<string, PackageCheckIn>

export function packageCheckIns(servosPackage: PackageDetail): PackageCheckIns {
  return new Map((servosPackage.check_ins ?? []).map((checkIn) => [checkIn.date, checkIn]))
}

export function packageEarliestDate(servosPackage: PackageDetail, today: Date) {
  const first = servosPackage.check_ins?.[0]
  return first ? parseISO(first.date) : today
}

export function packageDayUnavailable(checkIns: PackageCheckIns, date: Date, checkIn: Date | undefined) {
  if (checkIn && date > checkIn) {
    const stay = checkIns.get(toDateParam(checkIn))
    return !stay?.nights.includes(differenceInCalendarDays(date, checkIn))
  }

  return !checkIns.has(toDateParam(date))
}

export function dayKeyIn(moment: string | number | Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(moment))
}

export function venueToday(timeZone: string) {
  return dayKeyIn(Date.now(), timeZone)
}

export function calendarDate(dayKey: string) {
  const [year, month, day] = dayKey.split("-").map(Number)
  return new Date(year, month - 1, day)
}

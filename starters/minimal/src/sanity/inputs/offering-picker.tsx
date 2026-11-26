import { Select, Stack, Text } from "@sanity/ui"
import { useEffect, useState } from "react"
import { set, unset, useFormValue, type StringInputProps } from "sanity"

import { isBookingSection, type BookingSection } from "../../config/booking"
import { env } from "../../config/env"
import { listOfferings, type CatalogEntry } from "../../lib/catalog"
import { servos } from "../../lib/servos-client"

type State =
  { status: "loading" } | { status: "ready"; entries: CatalogEntry[] } | { status: "failed"; message: string }

/**
 * Lists the offerings in the chosen SERVOS section, so editors pick a name
 * instead of pasting an id. Without a SERVOS key it falls back to a text field.
 */
export function OfferingPicker(props: StringInputProps) {
  const { value, onChange, path, elementProps } = props
  // The section is a sibling field (`servosOffering.id`) or, inside a list, the list's sibling.
  const siblingSection = useFormValue([...path.slice(0, -1), "section"])
  const listSection = useFormValue([...path.slice(0, -2), "section"])
  const section = isBookingSection(siblingSection) ? siblingSection : listSection
  const inList = typeof path[path.length - 1] === "object"
  const [loaded, setLoaded] = useState<{ section: BookingSection; state: State }>()
  // A new section shows "loading" until its own list arrives.
  const state: State = loaded && loaded.section === section ? loaded.state : { status: "loading" }

  useEffect(() => {
    if (!env.servosApiKey || !isBookingSection(section)) return

    let cancelled = false
    listOfferings(servos, section)
      .then((entries) => !cancelled && setLoaded({ section, state: { status: "ready", entries } }))
      .catch((error: unknown) => {
        if (!cancelled) setLoaded({ section, state: { status: "failed", message: String(error) } })
      })
    return () => {
      cancelled = true
    }
  }, [section])

  if (!env.servosApiKey) {
    return (
      <Stack gap={2}>
        {props.renderDefault(props)}
        <Text size={1} muted>
          Add PUBLIC_SERVOS_API_KEY to .env.local to pick from a list.
        </Text>
      </Stack>
    )
  }

  if (!isBookingSection(section)) {
    return (
      <Text size={1} muted>
        Choose a section first.
      </Text>
    )
  }

  if (state.status === "failed") {
    return (
      <Stack gap={2}>
        {props.renderDefault(props)}
        <Text size={1} muted>
          Could not load offerings from SERVOS: {state.message}
        </Text>
      </Stack>
    )
  }

  const entries = state.status === "ready" ? state.entries : []
  const unknown = value && state.status === "ready" && !entries.some((entry) => entry.id === value)

  return (
    <Select
      {...elementProps}
      value={value ?? ""}
      disabled={state.status === "loading"}
      onChange={(event) => {
        const next = event.currentTarget.value
        onChange(next ? set(next) : unset())
      }}
    >
      <option value="">
        {state.status === "loading" ? "Loading offerings…" : inList ? "Pick an offering" : "The whole section"}
      </option>
      {entries.map((entry) => (
        <option key={entry.id} value={entry.id}>
          {entry.name}
        </option>
      ))}
      {unknown && <option value={value}>{value} (no longer in SERVOS)</option>}
    </Select>
  )
}

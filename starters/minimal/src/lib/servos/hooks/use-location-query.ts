import { useSyncExternalStore } from "react"

function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify)
  return () => window.removeEventListener("popstate", notify)
}

export function useLocationQuery() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  )
}

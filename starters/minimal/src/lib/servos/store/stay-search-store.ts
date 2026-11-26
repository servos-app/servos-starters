import type { StaySearchParams } from "../types"

export const DEFAULT_STAY_SEARCH: StaySearchParams = { adults: 2, children: 0, infants: 0 }

export interface StaySearchState {
  params: StaySearchParams
  isReady: boolean
}

const SERVER_STATE: StaySearchState = { params: DEFAULT_STAY_SEARCH, isReady: false }

function stored(key: string): StaySearchParams {
  try {
    const value = window.sessionStorage.getItem(key)
    if (!value) return DEFAULT_STAY_SEARCH

    return { ...DEFAULT_STAY_SEARCH, ...(JSON.parse(value) as Partial<StaySearchParams>) }
  } catch {
    return DEFAULT_STAY_SEARCH
  }
}

function store(key: string, search: StaySearchParams) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(search))
  } catch {
    return
  }
}

export function createStaySearchStore(key: string) {
  let state: StaySearchState | undefined
  const listeners = new Set<() => void>()

  const current = () => {
    state ??= { params: stored(key), isReady: true }
    return state
  }

  return {
    subscribe(notify: () => void) {
      listeners.add(notify)
      return () => {
        listeners.delete(notify)
      }
    },

    getSnapshot: current,

    getServerSnapshot: () => SERVER_STATE,

    search(changes: Partial<StaySearchParams>) {
      const params = { ...current().params, ...changes }
      store(key, params)
      state = { params, isReady: true }
      listeners.forEach((notify) => notify())
    },
  }
}

export type StaySearchStore = ReturnType<typeof createStaySearchStore>

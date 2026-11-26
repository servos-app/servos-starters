import { create } from "zustand"

/**
 * Site interface state that more than one component needs.
 *
 * Booking state (cart, stay search) lives in the SERVOS kit. Do not copy it here:
 * two cart stores can disagree. The language lives in the URL, not here.
 */
interface UiState {
  menuOpen: boolean
  openMenu: () => void
  closeMenu: () => void
}

export const useUiStore = create<UiState>()((set) => ({
  menuOpen: false,
  openMenu: () => set({ menuOpen: true }),
  closeMenu: () => set({ menuOpen: false }),
}))

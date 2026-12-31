import { create } from "zustand";

/** Panels that can be opened from more than one place. */
const useUiStore = create((set) => ({
  isCartOpen: false,
  isSearchOpen: false,
  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),
  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false }),
}));

export default useUiStore;

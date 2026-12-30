import { create } from "zustand";

const useSizeFilter = create((set) => ({
  selectedSizes: [],
  setSelectedSizes: (sizes) => set(() => ({ selectedSizes: sizes })),
  toggleSize: (size) =>
    set((state) => ({
      selectedSizes: state.selectedSizes.includes(size)
        ? state.selectedSizes.filter((s) => s !== size)
        : [...state.selectedSizes, size],
    })),
  clearSizes: () => set(() => ({ selectedSizes: [] })),
}));

export default useSizeFilter;

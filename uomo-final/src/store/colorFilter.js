import { create } from "zustand";

const useColorFilter = create((set) => ({
  selectedColors: [],
  setSelectedColors: (colors) => set(() => ({ selectedColors: colors })),
  toggleColor: (color) =>
    set((state) => ({
      selectedColors: state.selectedColors.includes(color)
        ? state.selectedColors.filter((c) => c !== color)
        : [...state.selectedColors, color],
    })),
  clearColors: () => set(() => ({ selectedColors: [] })),
}));

export default useColorFilter;

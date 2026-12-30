import { create } from "zustand";

const useSubcategoryFilter = create((set) => ({
  selectedSubcategories: [],
  setSelectedSubcategories: (subcategories) =>
    set(() => ({ selectedSubcategories: subcategories })),
  toggleSubcategory: (subcategory) =>
    set((state) => ({
      selectedSubcategories: state.selectedSubcategories.includes(subcategory)
        ? state.selectedSubcategories.filter((item) => item !== subcategory)
        : [...state.selectedSubcategories, subcategory],
    })),
  clearSubcategories: () => set(() => ({ selectedSubcategories: [] })),
}));

export default useSubcategoryFilter;

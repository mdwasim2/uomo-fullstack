import { create } from "zustand";

const useCategory = create((set) => ({
  categories: [],
  toggleCategory: (item) =>
    set((state) => ({
      categories: state.categories.includes(item)
        ? state.categories.filter((c) => c !== item)
        : [...state.categories, item],
    })),
  setCategories: (items) => set(() => ({ categories: items })),
  clearCategories: () => set(() => ({ categories: [] })),
  // backward compat: used by navbar & collection components (sets a single category)
  setCategoryItem: (item) => set(() => ({ categories: item ? [item] : [] })),
}));

export default useCategory;

import { create } from "zustand";

let nextId = 0;

const useToastStore = create((set) => ({
  toasts: [],
  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) })),
}));

/** Short feedback for something that happened away from where it is shown. */
export const toast = (message, tone = "info") => {
  nextId += 1;
  const id = nextId;
  useToastStore.setState((state) => ({
    toasts: [...state.toasts.slice(-2), { id, message, tone }],
  }));
  setTimeout(
    () => useToastStore.getState().dismiss(id),
    tone === "error" ? 7000 : 4000,
  );
};

export default useToastStore;

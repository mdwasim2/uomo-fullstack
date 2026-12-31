import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Whether this visitor allows visits to be measured. null: not asked yet. */
const useConsentStore = create(
  persist(
    (set) => ({
      allowsTracking: null,
      answer: (allowsTracking) => set({ allowsTracking }),
      askAgain: () => set({ allowsTracking: null }),
    }),
    { name: "uomo-tracking-consent" },
  ),
);

export const hasTracking = ({ tracking }) =>
  Boolean(
    tracking?.googleAnalyticsId ||
    tracking?.googleTagManagerId ||
    tracking?.metaPixelId,
  );

export default useConsentStore;

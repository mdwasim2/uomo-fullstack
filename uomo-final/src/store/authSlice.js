import { create } from "zustand";
import { persist } from "zustand/middleware";

const signedOut = { user: null, accessToken: null, refreshToken: null };

const useAuthStore = create(
  persist(
    (set) => ({
      ...signedOut,
      setAuth: ({ user, accessToken, refreshToken }) =>
        set({ user, accessToken, refreshToken }),
      setUser: (user) => set({ user }),
      setTokens: ({ accessToken, refreshToken }) =>
        set({ accessToken, refreshToken }),
      clearAuth: () => set(signedOut),
    }),
    { name: "uomo-auth" },
  ),
);

export const selectIsLoggedIn = (state) =>
  Boolean(state.accessToken && state.user);

export default useAuthStore;

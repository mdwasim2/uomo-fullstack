import { create } from "zustand";
import { persist } from "zustand/middleware";

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,

      setAuth: ({ user, accessToken, refreshToken }) =>
        set({ user, accessToken, refreshToken }),

      setUser: (user) => set({ user }),

      setTokens: ({ accessToken, refreshToken }) =>
        set({ accessToken, refreshToken }),

      clearAuth: () =>
        set({ user: null, accessToken: null, refreshToken: null }),

      // keep old clearUser for backward compat
      clearUser: () =>
        set({ user: null, accessToken: null, refreshToken: null }),

      isLoggedIn: () => Boolean(get().accessToken && get().user),
    }),
    {
      name: "uomo-auth",
    },
  ),
);

export default useAuthStore;

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, tokens } from "./api";
import type { User } from "./types";

type Auth = {
  user: User | null;
  isLoading: boolean;
  isError: boolean;
  can: (permission: string) => boolean;
  isMerchant: boolean;
  /** Others may prepare changes, but not put them on the website */
  canPublish: boolean;
  signIn: (id: string, password: string, keep: boolean) => Promise<User>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

export const canUseDashboard = (user: User | null) =>
  user?.role === "admin" ||
  user?.role === "staff" ||
  (user?.role === "merchant" && user.merchantStatus === "approved");

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const { data, isPending, isError } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      if (!tokens.refresh()) return null;
      try {
        return await api.get<User>("/auth/me");
      } catch (error) {
        if (!tokens.refresh()) return null;
        throw error;
      }
    },
    staleTime: 5 * 60_000,
  });
  const user = data ?? null;

  useEffect(() => {
    const signedOut = () => client.setQueryData(["me"], null);
    window.addEventListener("uomo:signed-out", signedOut);
    return () => window.removeEventListener("uomo:signed-out", signedOut);
  }, [client]);

  // Another person's data must not stay on screen. "me" is kept and replaced:
  // removing a query that is in use would leave this component unaware of it.
  const forget = () =>
    client.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== "me" });

  const can = (permission: string) =>
    user?.role === "admin" ||
    Boolean(user?.role === "staff" && user.permissions?.includes(permission));

  const value: Auth = {
    user,
    isLoading: isPending,
    isError,
    isMerchant: user?.role === "merchant",
    can,
    canPublish: user?.role === "merchant" || can("content.publish"),
    signIn: async (identifier, password, keep) => {
      const session = await api.post<{
        accessToken: string;
        refreshToken: string;
      }>("/auth/login", { identifier, password });
      tokens.save(session.accessToken, session.refreshToken, keep);
      const me = await api.get<User>("/auth/me");
      if (!canUseDashboard(me)) {
        await api
          .post("/auth/logout", { refreshToken: session.refreshToken })
          .catch(() => undefined);
        tokens.clear();
        throw new Error(
          me.role === "merchant"
            ? "Your merchant account is waiting for approval"
            : "This account cannot open the dashboard",
        );
      }
      forget();
      client.setQueryData(["me"], me);
      return me;
    },
    signOut: async () => {
      await api
        .post("/auth/logout", { refreshToken: tokens.refresh() })
        .catch(() => undefined);
      tokens.clear();
      forget();
      client.setQueryData(["me"], null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth needs AuthProvider");
  return value;
};

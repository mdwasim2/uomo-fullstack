import axios from "axios";
import useAuthStore from "@/store/authSlice";

const timeout = Number(process.env.NEXT_PUBLIC_BACKEND_TIMEOUT_MS);

// Requests carry the access token in the Authorization header. Cookies are left
// out: they are shared between localhost ports, so the dashboard's session
// would otherwise be sent from the storefront.
export const backendInstance = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5000/api",
  timeout: timeout > 0 ? timeout : 15000,
});

backendInstance.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// Requests that fail together share one refresh
let refreshing = null;

const refreshSession = () => {
  refreshing ??= backendInstance
    .post("/auth/refresh", {
      refreshToken: useAuthStore.getState().refreshToken,
    })
    .then(({ data }) => {
      useAuthStore.getState().setTokens(data);
    })
    .catch((error) => {
      // Being offline is no reason to sign someone out
      if (error.response) useAuthStore.getState().clearAuth();
      throw error;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

backendInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    const canRetry =
      response?.status === 401 &&
      config &&
      !config.isRetry &&
      !/\/auth\/(login|register|refresh|logout)/.test(config.url || "") &&
      useAuthStore.getState().refreshToken;
    if (!canRetry) throw error;

    await refreshSession();
    return backendInstance({ ...config, isRetry: true });
  },
);

/** The API's own message, which is written for customers, or a fallback. */
export const errorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  if (error?.response?.status >= 500) return fallback;
  if (error?.code === "ERR_NETWORK") {
    return "We could not reach the store. Check your connection and try again.";
  }
  return error?.response?.data?.message || fallback;
};

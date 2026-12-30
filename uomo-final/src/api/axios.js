import axios from "axios";

const DUMMY_API_BASE_URL =
  process.env.NEXT_PUBLIC_DUMMY_API_URL || "https://dummyjson.com/";
const BACKEND_API_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5000/api";
const rawBackendTimeout = Number(process.env.NEXT_PUBLIC_BACKEND_TIMEOUT_MS);
const BACKEND_API_TIMEOUT =
  Number.isFinite(rawBackendTimeout) && rawBackendTimeout > 0
    ? rawBackendTimeout
    : 15000;

export const instance = axios.create({
  baseURL: DUMMY_API_BASE_URL,
  timeout: 4000,
});

export const backendInstance = axios.create({
  baseURL: BACKEND_API_BASE_URL,
  timeout: BACKEND_API_TIMEOUT,
  withCredentials: true,
});

// Attach access token to every backend request
backendInstance.interceptors.request.use(
  (config) => {
    try {
      const raw = localStorage.getItem("uomo-auth");
      if (raw) {
        const parsed = JSON.parse(raw);
        const token = parsed?.state?.accessToken;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch {
      // ignore parse errors
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Auto-refresh on 401
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

backendInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/register") &&
      !originalRequest.url?.includes("/auth/refresh")
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return backendInstance(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await backendInstance.post(
          "/auth/refresh",
          {},
          { withCredentials: true },
        );
        const { accessToken, refreshToken } = res.data;

        // Update zustand persisted store in localStorage
        const raw = localStorage.getItem("uomo-auth");
        if (raw) {
          const parsed = JSON.parse(raw);
          parsed.state.accessToken = accessToken;
          parsed.state.refreshToken = refreshToken;
          localStorage.setItem("uomo-auth", JSON.stringify(parsed));
        }

        processQueue(null, accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return backendInstance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        // Clear auth on refresh failure
        localStorage.removeItem("uomo-auth");
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

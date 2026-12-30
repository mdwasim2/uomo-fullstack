/**
 * Axios Instance with Auto Token Refresh
 * Handles all API calls with automatic access token refresh on 401
 */

import axios, {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";
import { tokenStorage } from "./tokenStorage";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Flag to track if refresh is in progress
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

/**
 * Add request to queue during token refresh
 */
const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
};

/**
 * Subscribe to token refresh
 */
const addRefreshSubscriber = (callback: (token: string) => void) => {
  refreshSubscribers.push(callback);
};

/**
 * Refresh Access Token using Refresh Token
 */
const refreshAccessToken = async (): Promise<string> => {
  try {
    const refreshToken = tokenStorage.getRefreshToken();

    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    console.log("🔄 Refreshing access token...");

    const response = await axios.post(
      `${API_BASE_URL}/auth/refresh`,
      {},
      {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      },
    );

    const {
      accessToken,
      refreshToken: newRefreshToken,
      expiresIn,
    } = response.data;

    // Save new tokens
    tokenStorage.saveTokens(accessToken, newRefreshToken, expiresIn);

    console.log("✅ Token refreshed successfully");
    return accessToken;
  } catch (error) {
    console.error("❌ Token refresh failed:", error);
    tokenStorage.clearTokens();
    window.location.href = "/signin";
    throw error;
  }
};

/**
 * Create Axios Instance
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

/**
 * Request Interceptor - Add Authorization Header
 */
axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Get current access token
    const token = tokenStorage.getAccessToken();

    // Set Content-Type for multipart form data when needed
    if (config.data instanceof FormData) {
      config.headers = {
        ...(config.headers as any),
        "Content-Type": "multipart/form-data",
      } as typeof config.headers;
    }

    // Add authorization header
    if (token) {
      config.headers = {
        ...(config.headers as any),
        Authorization: `Bearer ${token}`,
      } as typeof config.headers;
      console.log("📤 Request with token sent to", config.url);
    }

    return config;
  },
  (error: AxiosError) => {
    console.error("❌ Request interceptor error:", error);
    return Promise.reject(error);
  },
);

/**
 * Response Interceptor - Handle 401 and Auto-Refresh
 */
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Only handle 401 errors
    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // Prevent infinite retry loop
    if (originalRequest._retry) {
      console.error("❌ Multiple 401s - Logging out");
      tokenStorage.clearTokens();
      window.location.href = "/signin";
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    // If already refreshing, queue the request
    if (isRefreshing) {
      console.log("⏳ Token refresh in progress, queuing request...");

      return new Promise((resolve) => {
        addRefreshSubscriber((token: string) => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          resolve(axiosInstance(originalRequest));
        });
      });
    }

    // Start refresh process
    isRefreshing = true;

    try {
      const newToken = await refreshAccessToken();

      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
      }

      isRefreshing = false;
      onRefreshed(newToken);

      // Retry original request with new token
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      isRefreshing = false;
      console.error("❌ Token refresh failed, redirecting to login");
      tokenStorage.clearTokens();
      window.location.href = "/signin";
      return Promise.reject(refreshError);
    }
  },
);

export default axiosInstance;

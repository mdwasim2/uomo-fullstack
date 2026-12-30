import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const ACCESS = "uomo_access_token";
const REFRESH = "uomo_refresh_token";

/** "Keep me signed in" uses localStorage; otherwise tokens end with the tab. */
const store = () =>
  localStorage.getItem(REFRESH) ? localStorage : sessionStorage;

export const tokens = {
  access: () => store().getItem(ACCESS),
  refresh: () => store().getItem(REFRESH),
  save(access: string, refresh: string, keep?: boolean) {
    const target =
      keep === undefined ? store() : keep ? localStorage : sessionStorage;
    if (keep !== undefined) tokens.clear();
    target.setItem(ACCESS, access);
    target.setItem(REFRESH, refresh);
  },
  clear() {
    for (const area of [localStorage, sessionStorage]) {
      area.removeItem(ACCESS);
      area.removeItem(REFRESH);
    }
  },
};

/**
 * Requests carry only the Authorization header. Leaving cookies out keeps the
 * dashboard and a storefront open in the same browser signed in separately.
 */
const http = axios.create({ baseURL: BASE_URL });

let refreshing: Promise<string> | null = null;

const refreshSession = async () => {
  const { data } = await axios.post(`${BASE_URL}/auth/refresh`, {
    refreshToken: tokens.refresh(),
  });
  tokens.save(data.accessToken, data.refreshToken);
  return data.accessToken as string;
};

http.interceptors.request.use((config) => {
  const token = tokens.access();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(undefined, async (error: AxiosError) => {
  const request = error.config as
    (InternalAxiosRequestConfig & { retried?: boolean }) | undefined;
  if (
    error.response?.status !== 401 ||
    !request ||
    request.retried ||
    request.url?.startsWith("/auth/login") ||
    !tokens.refresh()
  ) {
    throw error;
  }
  request.retried = true;
  refreshing ??= refreshSession().finally(() => {
    refreshing = null;
  });
  try {
    await refreshing;
  } catch (refreshError) {
    // Only a refused token ends the session; a dropped connection does not
    if ((refreshError as AxiosError).response) {
      tokens.clear();
      window.dispatchEvent(new Event("uomo:signed-out"));
    }
    throw error;
  }
  return http(request);
});

type Params = Record<string, unknown>;

/** Leave empty filters out of the URL. */
const clean = (params?: Params) =>
  params &&
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== "" && value !== undefined && value !== null,
    ),
  );

export const api = {
  get: async <T>(url: string, params?: Params) =>
    (await http.get<T>(url, { params: clean(params) })).data,
  post: async <T>(url: string, body?: unknown) =>
    (await http.post<T>(url, body)).data,
  put: async <T>(url: string, body?: unknown) =>
    (await http.put<T>(url, body)).data,
  delete: async <T>(url: string) => (await http.delete<T>(url)).data,
  /** Save a file the API generates, such as a CSV export. */
  download: async (url: string, filename: string, params?: Params) => {
    const { data } = await http.get<Blob>(url, {
      params: clean(params),
      responseType: "blob",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(data);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  },
};

type ApiError = {
  message?: string;
  errors?: { path: string; message: string }[];
};

export const errorMessage = (error: unknown) => {
  const failure = error as AxiosError<ApiError>;
  if (failure.response?.data?.message) return failure.response.data.message;
  if (failure.isAxiosError && !failure.response) {
    return "The server did not answer. Check your connection and try again.";
  }
  return (error as Error)?.message || "Something went wrong";
};

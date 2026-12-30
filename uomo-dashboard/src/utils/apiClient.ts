/**
 * Common API Service
 * Centralized API calls for all endpoints
 */

import axiosInstance from "./api";
import { AxiosError } from "axios";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  search?: string;
  [key: string]: any;
}

/**
 * Handle API errors
 */
const handleError = (error: any): never => {
  const axiosError = error as AxiosError<any>;
  const message =
    (axiosError.response?.data as any)?.message ||
    axiosError.message ||
    "An error occurred";

  console.error("❌ API Error:", message);
  throw new Error(message);
};

/**
 * Common API Service
 */
export const apiService = {
  /**
   * GET request
   */
  get: async <T = any>(url: string, params?: PaginationParams): Promise<T> => {
    try {
      console.log(`📤 GET ${url}`, params);
      const response = await axiosInstance.get<T>(url, { params });
      console.log(`📥 GET response from ${url}`, response.data);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * POST request
   */
  post: async <T = any>(url: string, data?: any, config?: any): Promise<T> => {
    try {
      console.log(`📤 POST ${url}`, data);
      const response = await axiosInstance.post<T>(
        url,
        data,
        data instanceof FormData
          ? {
              ...config,
              headers: {
                ...(config?.headers || {}),
                "Content-Type": "multipart/form-data",
              },
            }
          : config,
      );
      console.log(`📥 POST response from ${url}`, response.data);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * PUT request
   */
  put: async <T = any>(url: string, data?: any, config?: any): Promise<T> => {
    try {
      console.log(`📤 PUT ${url}`, data);
      const response = await axiosInstance.put<T>(
        url,
        data,
        data instanceof FormData
          ? {
              ...config,
              headers: {
                ...(config?.headers || {}),
                "Content-Type": "multipart/form-data",
              },
            }
          : config,
      );
      console.log(`📥 PUT response from ${url}`, response.data);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * PATCH request
   */
  patch: async <T = any>(url: string, data?: any): Promise<T> => {
    try {
      console.log(`📤 PATCH ${url}`, data);
      const response = await axiosInstance.patch<T>(url, data);
      console.log(`📥 PATCH response from ${url}`, response.data);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  /**
   * DELETE request
   */
  delete: async <T = any>(url: string): Promise<T> => {
    try {
      console.log(`📤 DELETE ${url}`);
      const response = await axiosInstance.delete<T>(url);
      console.log(`📥 DELETE response from ${url}`, response.data);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },
};

/**
 * Banners API
 */
export const bannersApi = {
  getAll: (params?: PaginationParams) => apiService.get("/banners", params),
  getOne: (id: string) => apiService.get(`/banners/${id}`),
  create: (data: any) => apiService.post("/banners", data),
  update: (id: string, data: any) => apiService.put(`/banners/${id}`, data),
  delete: (id: string) => apiService.delete(`/banners/${id}`),
};

export const journalsApi = {
  getAll: (params?: PaginationParams) => apiService.get("/journals", params),
  getOne: (id: string) => apiService.get(`/journals/${id}`),
  getBySlug: (slug: string) => apiService.get(`/journals/slug/${slug}`),
  create: (data: any) => apiService.post("/journals", data),
  update: (id: string, data: any) => apiService.put(`/journals/${id}`, data),
  delete: (id: string) => apiService.delete(`/journals/${id}`),
};

/**
 * Spring Collections API
 */
export const springCollectionsApi = {
  getAll: (params?: PaginationParams) =>
    apiService.get("/spring-collections", params),
  getOne: (id: string) => apiService.get(`/spring-collections/${id}`),
  create: (data: any) => apiService.post("/spring-collections", data),
  update: (id: string, data: any) =>
    apiService.put(`/spring-collections/${id}`, data),
  delete: (id: string) => apiService.delete(`/spring-collections/${id}`),
};

export const collectionSectionsApi = {
  getAll: (params?: PaginationParams) =>
    apiService.get("/collection-sections", params),
  getOne: (id: string) => apiService.get(`/collection-sections/${id}`),
  create: (data: any) => apiService.post("/collection-sections", data),
  update: (id: string, data: any) =>
    apiService.put(`/collection-sections/${id}`, data),
  delete: (id: string) => apiService.delete(`/collection-sections/${id}`),
};

/**
 * Limited Editions API
 */
export const limitedEditionsApi = {
  getAll: (params?: PaginationParams) =>
    apiService.get("/limited-editions", params),
  getOne: (id: string) => apiService.get(`/limited-editions/${id}`),
  create: (data: any) => apiService.post("/limited-editions", data),
  update: (id: string, data: any) =>
    apiService.put(`/limited-editions/${id}`, data),
  delete: (id: string) => apiService.delete(`/limited-editions/${id}`),
};

/**
 * Categories API
 */
export const categoriesApi = {
  getAll: (params?: PaginationParams) => apiService.get("/categories", params),
  getOne: (id: string) => apiService.get(`/categories/${id}`),
  create: (data: any) =>
    data instanceof FormData
      ? apiService.post("/categories", data)
      : apiService.post("/categories", data),
  update: (id: string, data: any) =>
    data instanceof FormData
      ? apiService.put(`/categories/${id}`, data)
      : apiService.put(`/categories/${id}`, data),
  delete: (id: string) => apiService.delete(`/categories/${id}`),
};

/**
 * Subcategories API
 */
export const subcategoriesApi = {
  getAll: (params?: PaginationParams) =>
    apiService.get("/subcategories", params),
  getOne: (id: string) => apiService.get(`/subcategories/${id}`),
  create: (data: any) =>
    data instanceof FormData
      ? apiService.post("/subcategories", data)
      : apiService.post("/subcategories", data),
  update: (id: string, data: any) =>
    data instanceof FormData
      ? apiService.put(`/subcategories/${id}`, data)
      : apiService.put(`/subcategories/${id}`, data),
  delete: (id: string) => apiService.delete(`/subcategories/${id}`),
  getByCategory: (categoryId: string, params?: PaginationParams) =>
    apiService.get(`/subcategories/category/${categoryId}`, params),
};

/**
 * Branches API
 */
export const branchesApi = {
  getAll: (params?: PaginationParams) => apiService.get("/branches", params),
  getOne: (id: string) => apiService.get(`/branches/${id}`),
  create: (data: any) => apiService.post("/branches", data),
  update: (id: string, data: any) => apiService.put(`/branches/${id}`, data),
  delete: (id: string) => apiService.delete(`/branches/${id}`),
  createAdmin: (data: any) => apiService.post("/branches/admin", data),
  updateAdmin: (id: string, data: any) =>
    apiService.put(`/branches/admin/${id}`, data),
  deleteAdmin: (id: string) => apiService.delete(`/branches/admin/${id}`),
};

/**
 * Products API
 */
export const productsApi = {
  getAll: (params?: PaginationParams) => apiService.get("/products", params),
  getOne: (id: string) => apiService.get(`/products/${id}`),
  create: (data: any) => apiService.post("/products", data),
  update: (id: string, data: any) => apiService.put(`/products/${id}`, data),
  delete: (id: string) => apiService.delete(`/products/${id}`),
  getVariants: (productId: string, params?: PaginationParams) =>
    apiService.get(`/products/${productId}/variants`, params),
  // Merchant-specific product APIs
  getMerchantProducts: (params?: PaginationParams) =>
    apiService.get("/products/merchant/my-products", params),
  createMerchantProduct: (data: any) =>
    apiService.post("/products/merchant", data),
  updateMerchantProduct: (id: string, data: any) =>
    apiService.put(`/products/merchant/${id}`, data),
  deleteMerchantProduct: (id: string) =>
    apiService.delete(`/products/merchant/${id}`),
  addVariant: (productId: string, data: any) =>
    apiService.post(`/products/${productId}/variants`, data),
  updateVariant: (productId: string, variantId: string, data: any) =>
    apiService.put(`/products/${productId}/variants/${variantId}`, data),
  deleteVariant: (productId: string, variantId: string) =>
    apiService.delete(`/products/${productId}/variants/${variantId}`),
};

export const brandsApi = {
  getAll: (params?: PaginationParams) => apiService.get("/brands", params),
  getOne: (id: string) => apiService.get(`/brands/${id}`),
  create: (data: any) => apiService.post("/brands", data),
  update: (id: string, data: any) => apiService.put(`/brands/${id}`, data),
  delete: (id: string) => apiService.delete(`/brands/${id}`),
  getPending: (params?: PaginationParams) =>
    apiService.get("/brands/admin/pending", params),
  approve: (id: string) => apiService.put(`/brands/${id}/approve`),
  reject: (id: string) => apiService.put(`/brands/${id}/reject`),
  toggleActive: (id: string, isActive: boolean) =>
    apiService.put(`/brands/${id}/toggle-active`, { isActive }),
  getMerchantBrands: (params?: PaginationParams) =>
    apiService.get("/brands/merchant/my-brands", params),
};

/**
 * Orders API
 */
export const ordersApi = {
  getAll: (params?: PaginationParams) => apiService.get("/orders", params),
  getOne: (id: string) => apiService.get(`/orders/${id}`),
  create: (data: any) => apiService.post("/orders", data),
  update: (id: string, data: any) => apiService.put(`/orders/${id}`, data),
  delete: (id: string) => apiService.delete(`/orders/${id}`),
};

export const eventsApi = {
  getAll: (params?: PaginationParams) => apiService.get("/events", params),
  getOne: (id: string) => apiService.get(`/events/${id}`),
  create: (data: any) => apiService.post("/events", data),
  update: (id: string, data: any) => apiService.put(`/events/${id}`, data),
  delete: (id: string) => apiService.delete(`/events/${id}`),
};

export const salesTargetsApi = {
  getSummary: () => apiService.get("/sales-targets/summary"),
  updateCurrent: (periodType: "weekly" | "monthly", targetAmount: number) =>
    apiService.put(`/sales-targets/${periodType}`, { targetAmount }),
};

export const deliveryChargesApi = {
  getByLocation: (params?: {
    city?: string;
    district?: string;
    area?: string;
  }) => apiService.get("/delivery-charge", params),
  getSettings: () => apiService.get("/delivery-charge/settings"),
  updateSettings: (data: {
    insideDhakaAmount?: number;
    outsideDhakaAmount?: number;
    insideDhakaLabel?: string;
    outsideDhakaLabel?: string;
    currency?: string;
  }) => apiService.put("/delivery-charge/settings", data),
};

/**
 * Merchants API (Admin only)
 */
export const merchantsApi = {
  getAll: (params?: PaginationParams) =>
    apiService.get("/auth/merchants", params),
  approve: (id: string) => apiService.put(`/auth/merchants/${id}/approve`, {}),
  reject: (id: string) => apiService.put(`/auth/merchants/${id}/reject`, {}),
};

/**
 * Users API (Admin only)
 */
export const authApi = {
  getMe: () => apiService.get("/auth/me"),
  updateMe: (data: any) => apiService.put("/auth/me", data),
  updateUser: (id: string, data: any) => apiService.put(`/auth/${id}`, data),
  deleteUser: (id: string) => apiService.delete(`/auth/${id}`),
};

export const usersApi = {
  getAll: (params?: PaginationParams) =>
    apiService.get("/auth/allusers", params),
  /**
   * Toggle user active/inactive status (admin only)
   * @param id user id
   * @param isActive boolean
   */
  toggleActive: (id: string, isActive: boolean) =>
    apiService.put(`/auth/users/${id}/toggle-active`, { isActive }),
};

/**
 * Partner Companies API (Admin only)
 */
export const partnerCompaniesApi = {
  getAll: (params?: PaginationParams) =>
    apiService.get("/partner-companies", params),
  create: (data: FormData) => apiService.post("/partner-companies", data),
  delete: (id: string) => apiService.delete(`/partner-companies/${id}`),
};

export default apiService;

/**
 * Authentication Utilities
 * Simple auth functions using axios instance
 */

import axiosInstance from "./api";
import { tokenStorage } from "./tokenStorage";

export type AuthResponse = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role?: string;
  merchantStatus?: string;
};

/**
 * Login
 */
export const login = async (identifier: string, password: string) => {
  try {
    const response = await axiosInstance.post("/auth/login", {
      identifier,
      password,
    });

    const { accessToken, refreshToken, expiresIn } = response.data;

    // Save tokens
    if (accessToken && refreshToken) {
      tokenStorage.saveTokens(accessToken, refreshToken, expiresIn || "15m");
      console.log("✅ Login successful, tokens saved");
    }

    return response.data;
  } catch (error: any) {
    console.error(
      "❌ Login failed:",
      error.response?.data?.message || error.message,
    );
    throw error;
  }
};

/**
 * Register
 */
export const register = async (
  name: string,
  email: string,
  password: string,
  phone?: string,
) => {
  try {
    const response = await axiosInstance.post("/auth/register", {
      name,
      email,
      password,
      phone,
    });

    const { accessToken, refreshToken, expiresIn } = response.data;

    // Save tokens
    if (accessToken && refreshToken) {
      tokenStorage.saveTokens(accessToken, refreshToken, expiresIn || "15m");
      console.log("✅ Registration successful, tokens saved");
    }

    return response.data;
  } catch (error: any) {
    console.error(
      "❌ Registration failed:",
      error.response?.data?.message || error.message,
    );
    throw error;
  }
};

export const registerMerchant = async (
  name: string,
  email: string,
  password: string,
  phone: string,
  businessName: string,
  businessDescription?: string,
  businessAddress?: string,
) => {
  try {
    const response = await axiosInstance.post("/auth/register-merchant", {
      name,
      email,
      password,
      phone,
      businessName,
      businessDescription,
      businessAddress,
    });

    return response.data;
  } catch (error: any) {
    console.error(
      "❌ Merchant registration failed:",
      error.response?.data?.message || error.message,
    );
    throw error;
  }
};

/**
 * Get Current User
 * Note: Don't check expiry here - let axios interceptor handle 401 auto-refresh
 */
export const getAuthUser = async (): Promise<AuthResponse | null> => {
  try {
    // Just make the request - axios interceptor will auto-refresh on 401
    const response = await axiosInstance.get("/auth/me");
    const userData = response.data.user || response.data;

    console.log("✅ User authenticated:", userData.name);

    return {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      role: userData.role,
      merchantStatus: userData.merchantStatus,
    };
  } catch (error: any) {
    console.error(
      "❌ Get auth user failed:",
      error.response?.data?.message || error.message,
    );
    return null;
  }
};

/**
 * Logout
 */
export const logout = async () => {
  try {
    await axiosInstance.post("/auth/logout");
    console.log("✅ Logout successful");
  } catch (error: any) {
    console.error("⚠️ Logout API failed:", error.message);
  } finally {
    // Clear tokens regardless of logout success
    tokenStorage.clearTokens();
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  const token = tokenStorage.getAccessToken();
  const refreshToken = tokenStorage.getRefreshToken();
  const isExpired = tokenStorage.isTokenExpired();

  return !!token && !!refreshToken && !isExpired;
};

/**
 * Get current access token
 */
export const getAccessToken = (): string | null => {
  return tokenStorage.getAccessToken();
};

/**
 * Get current refresh token
 */
export const getRefreshToken = (): string | null => {
  return tokenStorage.getRefreshToken();
};

export default {
  login,
  register,
  logout,
  getAuthUser,
  isAuthenticated,
  getAccessToken,
  getRefreshToken,
};

/**
 * Simple Token Storage
 * Store/retrieve tokens with sessionStorage
 */

const TOKEN_KEY = "uomo_access_token";
const REFRESH_TOKEN_KEY = "uomo_refresh_token";
const TOKEN_EXPIRY_KEY = "uomo_token_expiry";

export const tokenStorage = {
  /**
   * Save tokens
   */
  saveTokens: (
    accessToken: string,
    refreshToken: string,
    expiresIn = "15m",
  ) => {
    sessionStorage.setItem(TOKEN_KEY, accessToken);
    sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);

    // Calculate and store expiry time
    const expiryMs = parseExpiryTime(expiresIn);
    const expiryTime = Date.now() + expiryMs;
    sessionStorage.setItem(TOKEN_EXPIRY_KEY, expiryTime.toString());

    console.log("✅ Tokens saved", { expiresIn, expiryTime });
  },

  /**
   * Get access token
   */
  getAccessToken: (): string | null => {
    return sessionStorage.getItem(TOKEN_KEY);
  },

  /**
   * Get refresh token
   */
  getRefreshToken: (): string | null => {
    return sessionStorage.getItem(REFRESH_TOKEN_KEY);
  },

  /**
   * Check if access token is expired
   */
  isTokenExpired: (): boolean => {
    const expiry = sessionStorage.getItem(TOKEN_EXPIRY_KEY);
    if (!expiry) return true;
    return Date.now() > parseInt(expiry, 10);
  },

  /**
   * Check if token expires soon (within 5 minutes)
   */
  isTokenExpiringSoon: (): boolean => {
    const expiry = sessionStorage.getItem(TOKEN_EXPIRY_KEY);
    if (!expiry) return true;

    const timeRemaining = parseInt(expiry, 10) - Date.now();
    return timeRemaining > 0 && timeRemaining < 5 * 60 * 1000; // 5 minutes
  },

  /**
   * Clear all tokens
   */
  clearTokens: () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_EXPIRY_KEY);
    console.log("✅ Tokens cleared");
  },

  /**
   * Get time until expiry in milliseconds
   */
  getTimeUntilExpiry: (): number => {
    const expiry = sessionStorage.getItem(TOKEN_EXPIRY_KEY);
    if (!expiry) return 0;
    return Math.max(0, parseInt(expiry, 10) - Date.now());
  },
};

/**
 * Parse expiry time format (e.g., "15m", "7d") to milliseconds
 */
function parseExpiryTime(expiresIn: string): number {
  const match = expiresIn.match(/^(\d+)([smhd])$/);
  if (!match) return 15 * 60 * 1000; // Default 15 minutes

  const [, value, unit] = match;
  const num = parseInt(value, 10);

  switch (unit) {
    case "s":
      return num * 1000;
    case "m":
      return num * 60 * 1000;
    case "h":
      return num * 60 * 60 * 1000;
    case "d":
      return num * 24 * 60 * 60 * 1000;
    default:
      return 15 * 60 * 1000;
  }
}

export default tokenStorage;

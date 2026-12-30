import { normalizeProduct } from "@/lib/product";
import { backendInstance as api } from "./axios";

const get = async (url, params) => (await api.get(url, { params })).data;
const post = async (url, body) => (await api.post(url, body)).data;
const put = async (url, body) => (await api.put(url, body)).data;
const remove = async (url, params) => (await api.delete(url, { params })).data;

// ── Catalog ──

export const allProuct = async ({ search = "", limit = 1000 } = {}) => {
  const data = await get("/products", {
    limit,
    sort: "-createdAt",
    ...(search && { search }),
  });
  return data.items.map(normalizeProduct);
};

export const allCategories = async () =>
  (await get("/categories", { isActive: true, limit: 200 })).items;

export const allJournals = async () =>
  (await get("/journals", { isActive: true, limit: 100, sort: "-publishedAt" }))
    .items;

export const getStoreLocationsApi = async ({ search = "" } = {}) =>
  (await get("/branches/store-locator", { search, limit: 100 })).items || [];

// ── Reviews ──

export const getProductReviewsApi = (productId) =>
  get(`/reviews/product/${productId}`, { limit: 100 });

export const getRecentReviewsApi = async () =>
  (await get("/reviews/recent")).items || [];

export const createReviewApi = (productId, review) =>
  post(`/reviews/product/${productId}`, review);

// ── Account ──

export const loginUser = (credentials) => post("/auth/login", credentials);
export const registerUser = (details) => post("/auth/register", details);
export const logoutUser = (refreshToken) =>
  post("/auth/logout", { refreshToken });
export const getMe = () => get("/auth/me");
export const updateMeApi = (changes) => put("/auth/me", changes);
export const changePasswordApi = (passwords) =>
  put("/auth/me/password", passwords);
export const forgotPasswordApi = (email) =>
  post("/auth/forgot-password", { email });
export const resetPasswordApi = ({ token, password }) =>
  post(`/auth/reset-password/${encodeURIComponent(token)}`, { password });

// ── Cart and wishlist ──

export const fetchCartApi = () => get("/cart");
export const addCartItemApi = (line) => post("/cart", line);
export const updateCartItemApi = (productId, line) =>
  put(`/cart/${productId}`, line);
export const removeCartItemApi = (productId, variantId) =>
  remove(`/cart/${productId}`, variantId ? { variantId } : {});
export const clearCartApi = () => remove("/cart");

export const fetchWishlistApi = async () => (await get("/wishlist")).items;
export const addWishlistApi = async (productIds) =>
  (await post("/wishlist", { productIds })).items;
export const removeWishlistApi = async (productId) =>
  (await remove(`/wishlist/${productId}`)).items;

// ── Orders ──

/** Today's prices, discount and delivery for a cart, worked out by the API. */
export const quoteOrderApi = (details) => post("/orders/quote", details);
export const createOrderApi = (order) => post("/orders", order);
export const getMyOrdersApi = (params) =>
  get("/orders", { ...params, mine: true });
export const getOrderApi = (id) => get(`/orders/${id}`);
export const cancelOrderApi = (id) => post(`/orders/${id}/cancel`);
export const trackOrderApi = (details) => post("/orders/track", details);
export const startOnlinePaymentApi = (details) =>
  post("/payments/sslcommerz/checkout", details);
export const getMyReturnsApi = async () =>
  (await get("/returns/mine", { limit: 100 })).items;
export const requestReturnApi = (request) => post("/returns", request);

// ── Forms ──

export const subscribeNewsletterApi = (details) =>
  post("/newsletter/subscribe", details);
export const submitContactApi = (message) => post("/contact", message);

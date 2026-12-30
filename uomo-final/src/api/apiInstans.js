import { backendInstance, instance } from "./axios";

const normalizeBackendProduct = (product) => {
  const thumbnail =
    (Array.isArray(product?.images) && product.images[0]) ||
    product?.image ||
    "";

  return {
    ...product,
    id: product?._id,
    title: product?.name || "",
    thumbnail,
    images:
      Array.isArray(product?.images) && product.images.length > 0
        ? product.images
        : thumbnail
          ? [thumbnail]
          : [],
    rating: Number(product?.rating || 0),
    tags: Array.isArray(product?.tags) ? product.tags : [],
    sku: product?.slug || product?._id,
  };
};

// for all products
const allProductThirty = async () => {
  try {
    const response = await instance.get("/products");

    return response?.data?.products || [];
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const mapProductListResponse = (response) => {
  if (Array.isArray(response?.data?.items)) {
    return response.data.items.map(normalizeBackendProduct);
  }

  if (Array.isArray(response?.data)) {
    return response.data.map(normalizeBackendProduct);
  }

  return [];
};

const allProuct = async ({ search = "", limit = 1000, page = 1 } = {}) => {
  const response = await backendInstance.get("/products", {
    params: {
      limit,
      page,
      sort: "-createdAt",
      ...(search ? { search } : {}),
    },
  });

  return mapProductListResponse(response);
};

const allCategories = async () => {
  try {
    const response = await backendInstance.get("/categories", {
      params: {
        isActive: true,
        limit: 1000,
        sort: "slotPosition",
      },
    });

    if (Array.isArray(response?.data?.items)) {
      return response.data.items;
    }

    if (Array.isArray(response?.data)) {
      return response.data;
    }

    return [];
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const homeProducts = async () => {
  const response = await backendInstance.get("/products", {
    params: {
      limit: 30,
      page: 1,
      sort: "-createdAt",
    },
  });

  return mapProductListResponse(response);
};

const getProductBySlugApi = async (slug) => {
  if (!slug) return null;

  const response = await backendInstance.get(`/products/slug/${slug}`);
  return response?.data ? normalizeBackendProduct(response.data) : null;
};

const allBanners = async () => {
  try {
    const response = await backendInstance.get("/banners", {
      params: {
        isActive: true,
        limit: 20,
        page: 1,
        sort: "-createdAt",
      },
    });

    if (Array.isArray(response?.data?.items)) {
      return response.data.items;
    }

    if (Array.isArray(response?.data)) {
      return response.data;
    }

    return [];
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const allSpringCollections = async () => {
  try {
    const response = await backendInstance.get("/spring-collections", {
      params: {
        isActive: true,
        limit: 20,
        page: 1,
        sort: "-createdAt",
      },
    });

    if (Array.isArray(response?.data?.items)) {
      return response.data.items;
    }

    if (Array.isArray(response?.data)) {
      return response.data;
    }

    return [];
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const allCollectionSections = async () => {
  try {
    const response = await backendInstance.get("/collection-sections", {
      params: {
        isActive: true,
        limit: 50,
        page: 1,
        sort: "displayOrder",
      },
    });

    if (Array.isArray(response?.data?.items)) {
      return response.data.items.map((item) => ({
        ...item,
        productIds: Array.isArray(item?.productIds)
          ? item.productIds.map(normalizeBackendProduct)
          : [],
      }));
    }

    if (Array.isArray(response?.data)) {
      return response.data.map((item) => ({
        ...item,
        productIds: Array.isArray(item?.productIds)
          ? item.productIds.map(normalizeBackendProduct)
          : [],
      }));
    }

    return [];
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const allJournals = async () => {
  try {
    const response = await backendInstance.get("/journals", {
      params: {
        isActive: true,
        limit: 100,
        page: 1,
        sort: "-publishedAt",
      },
    });

    if (Array.isArray(response?.data?.items)) {
      return response.data.items;
    }

    if (Array.isArray(response?.data)) {
      return response.data;
    }

    return [];
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const getJournalBySlugApi = async (slug) => {
  const response = await backendInstance.get(`/journals/slug/${slug}`);
  return response.data;
};

const allLimitedEditions = async () => {
  const response = await backendInstance.get("/limited-editions", {
    params: {
      isActive: true,
      limit: 50,
      page: 1,
      sort: "order",
    },
  });

  if (Array.isArray(response?.data?.items)) {
    return response.data.items;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  return [];
};

const allPartnerCompanies = async ({ limit = 6 } = {}) => {
  try {
    const response = await backendInstance.get("/partner-companies", {
      params: {
        limit,
      },
    });

    if (Array.isArray(response?.data?.items)) {
      return response.data.items;
    }

    if (Array.isArray(response?.data)) {
      return response.data;
    }

    return [];
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const getPartnerCompaniesAdminApi = async () => {
  const response = await backendInstance.get("/partner-companies");
  return response.data;
};

const createPartnerCompanyApi = async ({
  name,
  website,
  displayOrder,
  isActive,
  logo,
}) => {
  const formData = new FormData();
  formData.append("name", name);
  formData.append("website", website || "");
  formData.append("displayOrder", displayOrder || 0);
  formData.append("isActive", String(Boolean(isActive)));
  formData.append("logo", logo);

  const response = await backendInstance.post("/partner-companies", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

const deletePartnerCompanyApi = async (id) => {
  const response = await backendInstance.delete(`/partner-companies/${id}`);
  return response.data;
};

// ── Auth API ──

const loginUser = async ({ identifier, password }) => {
  const response = await backendInstance.post("/auth/login", {
    identifier,
    password,
  });
  return response.data;
};

const registerUser = async ({ name, email, password }) => {
  const response = await backendInstance.post("/auth/register", {
    name,
    email,
    password,
  });
  return response.data;
};

const refreshTokenApi = async () => {
  const response = await backendInstance.post(
    "/auth/refresh",
    {},
    { withCredentials: true },
  );
  return response.data;
};

const logoutUser = async () => {
  const response = await backendInstance.post(
    "/auth/logout",
    {},
    { withCredentials: true },
  );
  return response.data;
};

const getMe = async () => {
  const response = await backendInstance.get("/auth/me");
  return response.data;
};

const updateMeApi = async (payload) => {
  const response = await backendInstance.put("/auth/me", payload);
  return response.data;
};

// ── Cart API ──

const fetchCartApi = async () => {
  const response = await backendInstance.get("/cart");
  return response.data;
};

const addCartItemApi = async ({
  product,
  quantity,
  price,
  variantId,
  color,
  size,
  sku,
}) => {
  const response = await backendInstance.post("/cart", {
    product,
    quantity,
    price,
    variantId,
    color,
    size,
    sku,
  });
  return response.data;
};

const updateCartItemApi = async (
  productId,
  { quantity, price, variantId, color, size, sku },
) => {
  const response = await backendInstance.put(`/cart/${productId}`, {
    quantity,
    price,
    variantId,
    color,
    size,
    sku,
  });
  return response.data;
};

const removeCartItemApi = async (productId, variantId) => {
  const response = await backendInstance.delete(`/cart/${productId}`, {
    params: variantId ? { variantId } : {},
  });
  return response.data;
};

const clearCartApi = async () => {
  const response = await backendInstance.delete("/cart");
  return response.data;
};

// ── Delivery Charge API ──

const getDeliveryChargeApi = async ({ city, district, area } = {}) => {
  const response = await backendInstance.get("/delivery-charge", {
    params: {
      city: city || "",
      district: district || "",
      area: area || "",
    },
  });
  return response.data;
};

// ── Order API ──

const createOrderApi = async ({
  items,
  total,
  billingAddress,
  shippingAddressDetails,
  shipToDifferentAddress,
  shippingAddress,
  paymentMethod,
  orderNotes,
  deliveryCharge,
  deliveryZone,
  customerType,
  guestCustomer,
}) => {
  const response = await backendInstance.post("/orders", {
    items,
    total,
    billingAddress,
    shippingAddressDetails,
    shipToDifferentAddress,
    shippingAddress,
    paymentMethod,
    orderNotes,
    deliveryCharge,
    deliveryZone,
    customerType,
    guestCustomer,
  });
  return response.data;
};

const getMyOrdersApi = async (params = {}) => {
  const response = await backendInstance.get("/orders", {
    params,
  });
  return response.data;
};

const subscribeNewsletterApi = async ({ email, source }) => {
  const response = await backendInstance.post("/newsletter/subscribe", {
    email,
    source,
  });
  return response.data;
};

const submitContactApi = async ({ name, email, message, source }) => {
  const response = await backendInstance.post("/contact", {
    name,
    email,
    message,
    source,
  });
  return response.data;
};

const getStoreLocationsApi = async ({ search = "", limit = 100 } = {}) => {
  const response = await backendInstance.get("/branches/store-locator", {
    params: {
      search,
      limit,
    },
  });

  if (Array.isArray(response?.data?.items)) {
    return response.data.items;
  }

  return [];
};

// ── Reviews, tracking and password reset ──

const getProductReviewsApi = async (productId) => {
  const response = await backendInstance.get(`/reviews/product/${productId}`, {
    params: { limit: 100 },
  });
  return response.data;
};

const getRecentReviewsApi = async () => {
  const response = await backendInstance.get("/reviews/recent");
  return response?.data?.items || [];
};

const createReviewApi = async (productId, { rating, comment }) => {
  const response = await backendInstance.post(`/reviews/product/${productId}`, {
    rating,
    comment,
  });
  return response.data;
};

const trackOrderApi = async ({ orderId, email }) => {
  const response = await backendInstance.post("/orders/track", {
    orderId,
    email,
  });
  return response.data;
};

const forgotPasswordApi = async (email) => {
  const response = await backendInstance.post("/auth/forgot-password", {
    email,
  });
  return response.data;
};

const resetPasswordApi = async ({ token, password }) => {
  const response = await backendInstance.post(
    `/auth/reset-password/${encodeURIComponent(token)}`,
    { password },
  );
  return response.data;
};

export {
  getProductReviewsApi,
  getRecentReviewsApi,
  createReviewApi,
  trackOrderApi,
  forgotPasswordApi,
  resetPasswordApi,
  allProductThirty,
  allProuct,
  getProductBySlugApi,
  allCategories,
  homeProducts,
  allBanners,
  allJournals,
  allSpringCollections,
  allLimitedEditions,
  allPartnerCompanies,
  getPartnerCompaniesAdminApi,
  createPartnerCompanyApi,
  deletePartnerCompanyApi,
  loginUser,
  registerUser,
  refreshTokenApi,
  logoutUser,
  getMe,
  updateMeApi,
  fetchCartApi,
  addCartItemApi,
  updateCartItemApi,
  removeCartItemApi,
  clearCartApi,
  getDeliveryChargeApi,
  createOrderApi,
  getMyOrdersApi,
  allCollectionSections,
  getJournalBySlugApi,
  subscribeNewsletterApi,
  submitContactApi,
  getStoreLocationsApi,
};

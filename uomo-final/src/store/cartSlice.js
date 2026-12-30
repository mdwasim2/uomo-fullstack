import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  addCartItemApi,
  clearCartApi,
  fetchCartApi,
  removeCartItemApi,
  updateCartItemApi,
} from "@/api/apiInstans";
import useAuthStore from "@/store/authSlice";

const getAuthState = () => useAuthStore.getState();

const hasAccessToken = () => {
  const auth = getAuthState();
  return Boolean(auth?.accessToken);
};

const normalizeCartItems = (cartPayload) => {
  const items = Array.isArray(cartPayload?.items) ? cartPayload.items : [];

  return items
    .map((item) => {
      const product = item?.product || {};
      const productId =
        typeof product === "string"
          ? product
          : product?._id || product?.id || item?.productId || item?.id;

      if (!productId) return null;

      const images =
        Array.isArray(product?.images) && product.images.length > 0
          ? product.images
          : product?.image
            ? [product.image]
            : [];

      const thumbnail = images[0] || product?.thumbnail || product?.image || "";

      const category =
        typeof product?.category === "string"
          ? product.category
          : product?.category?.name || "";

      return {
        id: item?.variantId
          ? `${String(productId)}-${String(item.variantId)}`
          : String(productId),
        productId: String(productId),
        variantId: item?.variantId ? String(item.variantId) : "",
        title: product?.name || product?.title || "Product",
        name: product?.name || product?.title || "Product",
        price: Number(item?.price ?? product?.price ?? 0),
        quantity: Math.max(1, Number(item?.quantity) || 1),
        thumbnail,
        images,
        category,
        color: item?.color || "",
        size: item?.size || "",
        sku: item?.sku || "",
      };
    })
    .filter(Boolean);
};

const resolveCartIdentity = (itemId, cartItems) => {
  const matched = cartItems.find((item) => String(item.id) === String(itemId));
  if (!matched) {
    return {
      productId: String(itemId),
      variantId: "",
    };
  }

  return {
    productId: String(matched.productId || matched.id),
    variantId: matched.variantId ? String(matched.variantId) : "",
  };
};

const createLocalCartItem = (item, productId, quantityToAdd) => {
  const variantId = item?.variantId ? String(item.variantId) : "";
  const itemId = String(
    item?.id || (variantId ? `${String(productId)}-${variantId}` : productId),
  );

  const images =
    Array.isArray(item?.images) && item.images.length > 0
      ? item.images
      : item?.image
        ? [item.image]
        : [];

  return {
    ...item,
    id: itemId,
    productId: String(productId),
    variantId,
    title: item?.title || item?.name || "Product",
    name: item?.name || item?.title || "Product",
    price: Number(item?.price || 0),
    quantity: quantityToAdd,
    images,
    thumbnail: item?.thumbnail || images[0] || "",
    category: item?.category || "",
    color: item?.color || "",
    size: item?.size || "",
    sku: item?.sku || "",
  };
};

const addItemLocally = (state, nextItem, quantityToAdd) => {
  const existing = state.cartItems.find((i) => i.id === nextItem.id);

  if (existing) {
    return {
      cartItems: state.cartItems.map((i) =>
        i.id === nextItem.id
          ? { ...i, quantity: (i.quantity || 1) + quantityToAdd }
          : i,
      ),
    };
  }

  return {
    cartItems: [...state.cartItems, nextItem],
  };
};

const useCartStore = create(
  persist(
    (set, get) => ({
      cartItems: [],
      isSyncing: false,

      syncCart: async () => {
        if (!hasAccessToken()) return;

        set({ isSyncing: true });
        try {
          const cart = await fetchCartApi();
          set({ cartItems: normalizeCartItems(cart) });
        } catch (error) {
          console.log(error);
        } finally {
          set({ isSyncing: false });
        }
      },

      addToCart: async (item) => {
        const quantityToAdd = Math.max(1, Number(item?.quantity) || 1);
        const productId = item?.productId || item?.id || item?._id;
        if (!productId) return;

        const nextItem = createLocalCartItem(item, productId, quantityToAdd);

        if (!hasAccessToken()) {
          set((state) => addItemLocally(state, nextItem, quantityToAdd));
          return;
        }

        set((state) => addItemLocally(state, nextItem, quantityToAdd));

        try {
          await addCartItemApi({
            product: productId,
            quantity: quantityToAdd,
            price: Number(item?.price || 0),
            variantId: item?.variantId,
            color: item?.color,
            size: item?.size,
            sku: item?.sku,
          });
          await get().syncCart();
        } catch (error) {
          set((state) => {
            const current = state.cartItems.find((i) => i.id === nextItem.id);
            if (!current) return state;

            const nextQuantity = (current.quantity || 1) - quantityToAdd;

            if (nextQuantity < 1) {
              return {
                cartItems: state.cartItems.filter((i) => i.id !== nextItem.id),
              };
            }

            return {
              cartItems: state.cartItems.map((i) =>
                i.id === nextItem.id ? { ...i, quantity: nextQuantity } : i,
              ),
            };
          });
          console.log(error);
        }
      },

      removeFromCart: async (id) => {
        if (!hasAccessToken()) {
          set((state) => ({
            cartItems: state.cartItems.filter((item) => item.id !== id),
          }));
          return;
        }

        const previousCartItems = get().cartItems;
        const currentItem = previousCartItems.find(
          (item) => String(item.id) === String(id),
        );
        if (!currentItem) return;

        set((state) => ({
          cartItems: state.cartItems.filter(
            (item) => String(item.id) !== String(id),
          ),
        }));

        try {
          const { productId, variantId } = resolveCartIdentity(
            id,
            previousCartItems,
          );
          await removeCartItemApi(productId, variantId);
          await get().syncCart();
        } catch (error) {
          set({ cartItems: previousCartItems });
          console.log(error);
        }
      },

      updateQuantity: async (id, quantity) => {
        if (!hasAccessToken()) {
          set((state) => {
            if (quantity < 1) {
              return {
                cartItems: state.cartItems.filter((item) => item.id !== id),
              };
            }
            return {
              cartItems: state.cartItems.map((item) =>
                item.id === id ? { ...item, quantity } : item,
              ),
            };
          });
          return;
        }

        const previousCartItems = get().cartItems;
        const currentItem = previousCartItems.find(
          (item) => String(item.id) === String(id),
        );
        if (!currentItem) return;

        set((state) => {
          if (quantity < 1) {
            return {
              cartItems: state.cartItems.filter(
                (item) => String(item.id) !== String(id),
              ),
            };
          }

          return {
            cartItems: state.cartItems.map((item) =>
              String(item.id) === String(id) ? { ...item, quantity } : item,
            ),
          };
        });

        try {
          const { productId, variantId } = resolveCartIdentity(
            id,
            previousCartItems,
          );

          if (quantity < 1) {
            await removeCartItemApi(productId, variantId);
          } else {
            await updateCartItemApi(productId, {
              quantity,
              price: Number(currentItem?.price || 0),
              variantId,
              color: currentItem?.color,
              size: currentItem?.size,
              sku: currentItem?.sku,
            });
          }

          await get().syncCart();
        } catch (error) {
          set({ cartItems: previousCartItems });
          console.log(error);
        }
      },

      clearCart: async () => {
        if (!hasAccessToken()) {
          set({ cartItems: [] });
          return;
        }

        try {
          await clearCartApi();
          set({ cartItems: [] });
        } catch (error) {
          console.log(error);
        }
      },

      resetCart: () => set({ cartItems: [] }),
    }),
    {
      name: "cart-storage",
    },
  ),
);

export default useCartStore;

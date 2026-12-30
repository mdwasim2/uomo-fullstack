import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  addCartItemApi,
  clearCartApi,
  fetchCartApi,
  removeCartItemApi,
  updateCartItemApi,
} from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import { normalizeProduct, toCartItem } from "@/lib/product";
import useAuthStore from "@/store/authSlice";
import { toast } from "@/store/toast";

const isSignedIn = () => Boolean(useAuthStore.getState().accessToken);

const fromServer = (cart) =>
  (cart?.items || [])
    .filter((line) => line.product)
    .map((line) => {
      const product = normalizeProduct(line.product);
      const variant = line.variantId
        ? product.variants.find((item) => item._id === line.variantId) || {
            _id: line.variantId,
            color: line.color,
            size: line.size,
            stock: line.stock,
          }
        : null;
      return {
        ...toCartItem(product, variant, line.quantity),
        price: line.price,
        // The API checks the stock again at checkout
        stock: line.stock ?? null,
      };
    });

const toServer = (item) => ({
  product: item.productId,
  variantId: item.variantId || undefined,
  quantity: item.quantity,
});

const withinStock = (quantity, stock) =>
  Math.max(1, Math.min(quantity, stock ?? 999, 999));

const withLine = (items, line) => {
  const existing = items.find((item) => item.id === line.id);
  if (!existing) return [...items, line];
  return items.map((item) =>
    item.id === line.id
      ? {
          ...item,
          ...line,
          quantity: withinStock(item.quantity + line.quantity, line.stock),
        }
      : item,
  );
};

const useCartStore = create(
  persist(
    (set, get) => {
      /** Show a change at once, then save it; undo it if the API refuses. */
      const save = async (nextItems, request) => {
        const previous = get().cartItems;
        set({ cartItems: nextItems });
        if (!isSignedIn()) {
          set({ isSaved: false });
          return true;
        }
        try {
          await request();
          return true;
        } catch (error) {
          set({ cartItems: previous });
          toast(
            errorMessage(error, "Your cart could not be updated."),
            "error",
          );
          return false;
        }
      };

      return {
        cartItems: [],
        couponCode: "",
        // Whether these lines are already in the signed-in customer's cart
        isSaved: false,

        /** Load the saved cart, first adding what was picked before sign-in. */
        syncCart: async () => {
          if (!isSignedIn()) return;
          try {
            let saved = fromServer(await fetchCartApi());
            if (!get().isSaved) {
              // One at a time, because they all change the same cart
              for (const line of get().cartItems) {
                const match = saved.find((item) => item.id === line.id);
                const missing = line.quantity - (match?.quantity || 0);
                if (missing > 0) {
                  await addCartItemApi(
                    toServer({ ...line, quantity: missing }),
                  ).catch(() => null);
                }
              }
              saved = fromServer(await fetchCartApi());
            }
            set({ cartItems: saved, isSaved: true });
          } catch {
            // Keep showing the lines we have; checkout prices them again
          }
        },

        addToCart: (line) =>
          save(withLine(get().cartItems, line), () =>
            addCartItemApi(toServer(line)),
          ),

        removeFromCart: (id) => {
          const line = get().cartItems.find((item) => item.id === id);
          if (!line) return false;
          return save(
            get().cartItems.filter((item) => item.id !== id),
            () => removeCartItemApi(line.productId, line.variantId),
          );
        },

        updateQuantity: (id, wanted) => {
          const line = get().cartItems.find((item) => item.id === id);
          if (!line) return false;
          const quantity = withinStock(wanted, line.stock);
          return save(
            get().cartItems.map((item) =>
              item.id === id ? { ...item, quantity } : item,
            ),
            () =>
              updateCartItemApi(
                line.productId,
                toServer({ ...line, quantity }),
              ),
          );
        },

        clearCart: async () => {
          const isCleared = await save([], clearCartApi);
          if (isCleared) set({ couponCode: "" });
        },

        /** Prices from a quote replace the ones saved with the cart. */
        applyPrices: (lines) => {
          const prices = new Map(
            lines.map((line) => [
              line.variantId
                ? `${line.product}-${line.variantId}`
                : String(line.product),
              line.price,
            ]),
          );
          const items = get().cartItems;
          if (
            items.some(
              (item) =>
                prices.has(item.id) && prices.get(item.id) !== item.price,
            )
          ) {
            set({
              cartItems: items.map((item) => ({
                ...item,
                price: prices.get(item.id) ?? item.price,
              })),
            });
          }
        },

        setCouponCode: (couponCode) => set({ couponCode }),

        /** Forget the cart here without touching the one on the server. */
        resetCart: () =>
          set({ cartItems: [], couponCode: "", isSaved: isSignedIn() }),
      };
    },
    {
      name: "cart-storage",
      version: 1,
      // Carts saved by the previous version have the same id and quantity
      migrate: (state) => ({
        cartItems: (state?.cartItems || [])
          .filter((item) => /^[0-9a-f]{24}$/i.test(item?.productId || ""))
          .map((item) => ({
            id: item.id,
            productId: item.productId,
            variantId: item.variantId || "",
            slug: item.slug || "",
            title: item.title || item.name || "",
            price: Number(item.price || 0),
            thumbnail: item.thumbnail || "",
            category: item.category || "",
            color: item.color || "",
            size: item.size || "",
            quantity: Number(item.quantity) || 1,
            stock: null,
          })),
        couponCode: "",
        isSaved: Boolean(useAuthStore.getState().accessToken),
      }),
    },
  ),
);

export const selectCartCount = (state) =>
  state.cartItems.reduce((sum, item) => sum + item.quantity, 0);

export default useCartStore;

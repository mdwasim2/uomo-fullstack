import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  addWishlistApi,
  fetchWishlistApi,
  removeWishlistApi,
} from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import { normalizeProduct } from "@/lib/product";
import useAuthStore from "@/store/authSlice";
import { toast } from "@/store/toast";

const isSignedIn = () => Boolean(useAuthStore.getState().accessToken);

const toItem = (product) => {
  const { id, slug, title, price, compareAtPrice, thumbnail, category } =
    normalizeProduct({ ...product, image: product.thumbnail });
  return { id, slug, title, price, compareAtPrice, thumbnail, category };
};

const useWishlistStore = create(
  persist(
    (set, get) => {
      const save = async (nextItems, request) => {
        const previous = get().wishlistItems;
        set({ wishlistItems: nextItems });
        if (!isSignedIn()) return;
        try {
          await request();
        } catch (error) {
          set({ wishlistItems: previous });
          toast(
            errorMessage(error, "Your wishlist could not be updated."),
            "error",
          );
        }
      };

      return {
        wishlistItems: [],
        // Whether these items are already in the signed-in customer's list
        isSaved: false,

        syncWishlist: async () => {
          if (!isSignedIn()) return;
          const { isSaved, wishlistItems } = get();
          const ids = wishlistItems
            .map((item) => item.id)
            .filter((id) => /^[0-9a-f]{24}$/i.test(id));
          try {
            const items =
              !isSaved && ids.length
                ? await addWishlistApi(ids)
                : await fetchWishlistApi();
            set({ wishlistItems: items.map(toItem), isSaved: true });
          } catch {
            // Keep showing the items we have
          }
        },

        toggleWishlist: (product) => {
          const item = toItem(product);
          const items = get().wishlistItems;
          return items.some(({ id }) => id === item.id)
            ? save(
                items.filter(({ id }) => id !== item.id),
                () => removeWishlistApi(item.id),
              )
            : save([...items, item], () => addWishlistApi([item.id]));
        },

        resetWishlist: () => set({ wishlistItems: [], isSaved: false }),
      };
    },
    { name: "wishlist-storage" },
  ),
);

export default useWishlistStore;

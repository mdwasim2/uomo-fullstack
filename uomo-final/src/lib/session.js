import { getMe, logoutUser } from "@/api/apiInstans";
import useAuthStore from "@/store/authSlice";
import useCartStore from "@/store/cartSlice";
import useWishlistStore from "@/store/wishlist";

/** Sign in with the answer from the login or register endpoint. */
export const startSession = async ({ accessToken, refreshToken, ...user }) => {
  const { setAuth, setUser } = useAuthStore.getState();
  setAuth({ user, accessToken, refreshToken });
  await Promise.all([
    // Adds the saved addresses, which the login answer leaves out
    getMe()
      .then(setUser)
      .catch(() => null),
    useCartStore.getState().syncCart(),
    useWishlistStore.getState().syncWishlist(),
  ]);
};

export const endSession = async () => {
  const { refreshToken, clearAuth } = useAuthStore.getState();
  await logoutUser(refreshToken).catch(() => null);
  clearAuth();
  useCartStore.getState().resetCart();
  useWishlistStore.getState().resetWishlist();
};

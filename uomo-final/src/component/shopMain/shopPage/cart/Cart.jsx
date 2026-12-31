"use client";

import { Link } from "react-router-dom";
import { errorMessage } from "@/api/axios";
import EmptyState from "@/component/common/EmptyState";
import CartLine from "@/component/shopMain/addToCart/CartLine";
import useHydrated from "@/coustomHook/useHydrated";
import useQuote from "@/coustomHook/useQuote";
import useCartStore from "@/store/cartSlice";
import CouponForm from "../CouponForm";
import PageShell from "../PageShell";
import Totals from "../Totals";

const Summary = () => {
  const cartItems = useCartStore((state) => state.cartItems);
  const quote = useQuote();
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const totals = quote.data || { subtotal, discount: 0, total: subtotal };

  return (
    <aside
      aria-label="Summary"
      className="border border-footer p-6 lg:sticky lg:top-[108px] lg:self-start lg:p-8"
    >
      <h2 className="pb-4 texts_18_medium text-head">Summary</h2>
      <CouponForm />
      <div
        className={`pt-4 transition-opacity ${quote.isFetching ? "opacity-60" : ""}`}
      >
        <Totals
          {...totals}
          couponCode={quote.data?.coupon?.code}
          isDeliveryKnown={false}
          total={totals.subtotal - (totals.discount || 0)}
        />
      </div>
      {quote.isError && (
        <p role="alert" className="pt-4 texts_14_regular text-red">
          {errorMessage(quote.error)}
        </p>
      )}
      <Link to="/cart/shoping-and-checkout" className="btn mt-6 w-full">
        Checkout
      </Link>
    </aside>
  );
};

const Cart = () => {
  const isHydrated = useHydrated();
  const cartItems = useCartStore((state) => state.cartItems);
  const clearCart = useCartStore((state) => state.clearCart);

  return (
    <PageShell title="Cart" step={0}>
      {!isHydrated ? (
        <div className="min-h-[320px]" />
      ) : cartItems.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          text="Pieces you add will wait for you here."
          to="/shop"
          action="Shop all"
        />
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-16">
          <div>
            <ul className="divide-y divide-footer border-b border-footer">
              {cartItems.map((item) => (
                <li key={item.id} className="py-6 first:pt-0">
                  <CartLine item={item} />
                </li>
              ))}
            </ul>
            <div className="flex justify-between gap-4 pt-6 texts_14_medium text-head">
              <Link
                to="/shop"
                className="underline underline-offset-4 hover:text-red"
              >
                Continue shopping
              </Link>
              <button
                type="button"
                onClick={clearCart}
                className="text-second underline underline-offset-4 hover:text-head"
              >
                Empty cart
              </button>
            </div>
          </div>
          <Summary />
        </div>
      )}
    </PageShell>
  );
};

export default Cart;

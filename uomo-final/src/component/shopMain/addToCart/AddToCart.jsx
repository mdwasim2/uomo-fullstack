"use client";

import { Link } from "react-router-dom";
import EmptyState from "@/component/common/EmptyState";
import Sheet from "@/component/common/Sheet";
import { formatBDT } from "@/lib/money";
import useCartStore, { selectCartCount } from "@/store/cartSlice";
import useUiStore from "@/store/ui";
import CartLine from "./CartLine";

/** The cart drawer, opened from the header and after adding a product. */
const AddToCart = () => {
  const cartItems = useCartStore((state) => state.cartItems);
  const count = useCartStore(selectCartCount);
  const closeCart = useUiStore((state) => state.closeCart);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <Sheet
      open
      onClose={closeCart}
      title={count ? `Cart (${count})` : "Cart"}
      footer={
        count > 0 && (
          <>
            <p className="flex justify-between texts_16_medium text-head">
              Subtotal
              <span className="tabular-nums">{formatBDT(subtotal)}</span>
            </p>
            <p className="pb-5 pt-1 texts_14_regular text-second">
              Delivery and discounts are worked out at checkout.
            </p>
            <div className="grid gap-3">
              <Link
                to="/cart/shoping-and-checkout"
                onClick={closeCart}
                className="btn"
              >
                Checkout
              </Link>
              <Link to="/cart" onClick={closeCart} className="btn btn-outline">
                View cart
              </Link>
            </div>
          </>
        )
      }
    >
      {count ? (
        <ul className="divide-y divide-footer px-6">
          {cartItems.map((item) => (
            <li key={item.id} className="py-5">
              <CartLine item={item} onNavigate={closeCart} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="px-6">
          <EmptyState
            title="Your cart is empty"
            text="Pieces you add will wait for you here."
          />
          <Link to="/shop" onClick={closeCart} className="btn w-full">
            Shop all
          </Link>
        </div>
      )}
    </Sheet>
  );
};

export default AddToCart;

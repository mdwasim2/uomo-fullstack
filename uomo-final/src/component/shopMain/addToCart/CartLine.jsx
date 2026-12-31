"use client";

import { Link } from "react-router-dom";
import Images from "@/component/common/Images";
import QuantityInput from "@/component/common/QuantityInput";
import { formatBDT } from "@/lib/money";
import { productPath } from "@/lib/product";
import useCartStore from "@/store/cartSlice";

/** One cart line: picture, option, quantity, price and remove. */
const CartLine = ({ item, onNavigate }) => {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const path = productPath({ slug: item.slug, id: item.productId });
  const option = [item.color, item.size].filter(Boolean).join(" / ");

  return (
    <div className="flex gap-4">
      <Link
        to={path}
        onClick={onNavigate}
        tabIndex={-1}
        aria-hidden="true"
        className="h-[120px] w-[96px] shrink-0 bg-secondbg"
      >
        <Images
          imgSrc={item.thumbnail}
          sizes="96px"
          className="h-full w-full object-cover object-top"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-4">
          <Link
            to={path}
            onClick={onNavigate}
            className="line-clamp-2 texts_16_regular text-head hover:underline"
          >
            {item.title}
          </Link>
          <p className="shrink-0 tabular-nums texts_16_medium text-head">
            {formatBDT(item.price * item.quantity)}
          </p>
        </div>
        <p className="texts_14_regular text-second">
          {[option, item.quantity > 1 && `${formatBDT(item.price)} each`]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <QuantityInput
            value={item.quantity}
            max={item.stock}
            label={item.title}
            onChange={(quantity) => updateQuantity(item.id, quantity)}
          />
          <button
            type="button"
            onClick={() => removeFromCart(item.id)}
            aria-label={`Remove ${item.title}`}
            className="py-2 texts_14_regular text-second underline underline-offset-4 hover:text-head"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartLine;

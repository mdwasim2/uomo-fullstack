"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { FiX } from "react-icons/fi";
import { quoteOrderApi } from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import { toOrderItems } from "@/coustomHook/useQuote";
import useCartStore from "@/store/cartSlice";

const CouponForm = ({ email }) => {
  const { cartItems, couponCode, setCouponCode } = useCartStore();
  const [draft, setDraft] = useState("");

  const mutation = useMutation({
    mutationFn: (code) =>
      quoteOrderApi({
        items: toOrderItems(cartItems),
        couponCode: code,
        email: email || undefined,
      }),
    onSuccess: (quote, code) => {
      setCouponCode(quote.coupon?.code || code);
      setDraft("");
    },
  });

  if (couponCode) {
    return (
      <p className="flex items-center justify-between bg-secondbg py-1 pl-4 pr-1 texts_14_regular text-head">
        <span>
          Coupon <strong className="font-medium">{couponCode}</strong> applied
        </span>
        <button
          type="button"
          aria-label={`Remove coupon ${couponCode}`}
          onClick={() => setCouponCode("")}
          className="flex h-10 w-10 items-center justify-center hover:text-red"
        >
          <FiX size={16} />
        </button>
      </p>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (draft.trim()) mutation.mutate(draft.trim().toUpperCase());
      }}
    >
      <div className="flex border border-[#8c8c8c] focus-within:border-head">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-label="Coupon code"
          aria-invalid={mutation.isError}
          aria-describedby="coupon-error"
          placeholder="Coupon code"
          autoComplete="off"
          className="h-12 min-w-0 flex-1 px-4 text-[16px] uppercase text-head outline-none placeholder:normal-case placeholder:text-second"
        />
        <button
          type="submit"
          disabled={mutation.isPending || !draft.trim()}
          className="px-5 texts_14_medium uppercase text-head hover:text-red disabled:cursor-not-allowed disabled:text-second"
        >
          Apply
        </button>
      </div>
      <p id="coupon-error" role="alert" className="texts_14_regular text-red">
        {mutation.isError &&
          errorMessage(mutation.error, "That coupon could not be applied.")}
      </p>
    </form>
  );
};

export default CouponForm;

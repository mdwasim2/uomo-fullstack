"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import {
  createOrderApi,
  registerUser,
  startOnlinePaymentApi,
  updateMeApi,
} from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import EmptyState from "@/component/common/EmptyState";
import Field from "@/component/common/Field";
import Images from "@/component/common/Images";
import useHydrated from "@/coustomHook/useHydrated";
import useQuote, { toOrderItems } from "@/coustomHook/useQuote";
import { addressSchema, fromSavedAddress, toSavedAddress } from "@/lib/address";
import { saveLastOrder } from "@/lib/lastOrder";
import { formatBDT } from "@/lib/money";
import { startSession } from "@/lib/session";
import { usePublishedPages, useSettings } from "@/lib/settingsContext";
import useAuthStore, { selectIsLoggedIn } from "@/store/authSlice";
import useCartStore from "@/store/cartSlice";
import AddressFields from "../AddressFields";
import CouponForm from "../CouponForm";
import PageShell from "../PageShell";
import Totals from "../Totals";

const schema = z
  .object({
    billing: addressSchema,
    shipDifferent: z.boolean(),
    // Checked below, and only when it is used
    shipping: z.any(),
    createAccount: z.boolean(),
    password: z.string(),
    saveAddress: z.boolean(),
    orderNotes: z.string().trim().max(1000),
    paymentMethod: z.string().min(1, "Choose how to pay"),
  })
  .superRefine((values, context) => {
    const add = (path, message) =>
      context.addIssue({ code: "custom", path, message });

    if (values.shipDifferent) {
      addressSchema
        .safeParse(values.shipping)
        .error?.issues.forEach((issue) =>
          add(["shipping", ...issue.path], issue.message),
        );
    }
    if (values.createAccount) {
      if (!values.billing.email) {
        add(["billing", "email"], "An account needs an email address");
      }
      if (values.password.length < 8) {
        add(["password"], "Use at least 8 characters");
      }
    }
  });

const sectionTitle = "pb-5 texts_18_medium text-head";
const checkClass = "h-4 w-4 shrink-0 accent-head";

const OrderLines = () => (
  <ul className="space-y-4 border-b border-footer pb-5">
    {useCartStore((state) => state.cartItems).map((item) => (
      <li key={item.id} className="flex gap-4">
        <Images
          imgSrc={item.thumbnail}
          sizes="56px"
          className="h-[70px] w-[56px] shrink-0 bg-secondbg object-cover object-top"
        />
        <div className="min-w-0 flex-1 texts_14_regular text-head">
          <p className="line-clamp-2">{item.title}</p>
          <p className="text-second">
            {[item.color, item.size, `Qty ${item.quantity}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <p className="tabular-nums texts_14_medium text-head">
          {formatBDT(item.price * item.quantity)}
        </p>
      </li>
    ))}
  </ul>
);

const CheckoutForm = () => {
  const navigate = useNavigate();
  const { checkout } = useSettings();
  const terms = usePublishedPages().find(({ slug }) => /^terms/.test(slug));
  const user = useAuthStore((state) => state.user);
  const isLoggedIn = useAuthStore(selectIsLoggedIn);
  const cartItems = useCartStore((state) => state.cartItems);
  const couponCode = useCartStore((state) => state.couponCode);
  const resetCart = useCartStore((state) => state.resetCart);
  const [submitError, setSubmitError] = useState("");
  // Stays on once the order exists, until the next page has opened
  const [isLeaving, setIsLeaving] = useState(false);

  const payments = checkout.payments.filter((payment) => payment.enabled);
  const hasShipping = Boolean(user?.shippingAddress?.streetAddress);

  const {
    register,
    handleSubmit,
    control,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      billing: fromSavedAddress(user?.billingAddress, user),
      shipDifferent: hasShipping,
      shipping: fromSavedAddress(
        user?.shippingAddress,
        hasShipping ? user : null,
      ),
      createAccount: false,
      password: "",
      saveAddress: !user?.billingAddress?.streetAddress,
      orderNotes: "",
      paymentMethod: payments[0]?.key || "",
    },
  });

  const [shipDifferent, createAccount, paymentMethod, billing, shipping] =
    useWatch({
      control,
      name: [
        "shipDifferent",
        "createAccount",
        "paymentMethod",
        "billing",
        "shipping",
      ],
    });
  const destination = shipDifferent ? shipping : billing;
  // Coupons can be limited per customer, which the API checks by email
  const [quoteEmail, setQuoteEmail] = useState(billing.email);
  const quote = useQuote({
    district: destination.province,
    city: destination.city,
    email: quoteEmail,
  });

  if (!isLoggedIn && !checkout.guestCheckout) {
    return (
      <EmptyState
        title="Log in to check out"
        text="Your cart will be here when you come back."
        to="/login-register?next=/cart/shoping-and-checkout"
        action="Log in or register"
      />
    );
  }

  const placeOrder = async (values) => {
    setSubmitError("");
    try {
      let accountExists = isLoggedIn;
      if (!isLoggedIn && values.createAccount) {
        const { firstName, lastName, email } = values.billing;
        await startSession(
          await registerUser({
            name: `${firstName} ${lastName}`.trim(),
            email,
            password: values.password,
          }),
        );
        accountExists = true;
      }

      const billingAddress = { ...values.billing, country: "BD" };
      const order = await createOrderApi({
        items: toOrderItems(cartItems),
        total: quote.data.total,
        couponCode: couponCode || undefined,
        billingAddress,
        shippingAddressDetails: values.shipDifferent
          ? { ...values.shipping, country: "BD" }
          : billingAddress,
        shipToDifferentAddress: values.shipDifferent,
        paymentMethod: values.paymentMethod,
        orderNotes: values.orderNotes,
        ...(!accountExists && {
          guestCustomer: {
            firstName: values.billing.firstName,
            lastName: values.billing.lastName,
            email: values.billing.email,
            phone: values.billing.phone,
          },
        }),
      });

      setIsLeaving(true);
      saveLastOrder(order);
      if (accountExists && values.saveAddress) {
        updateMeApi({ billingAddress: toSavedAddress(values.billing) })
          .then(useAuthStore.getState().setUser)
          .catch(() => null);
      }
      resetCart();

      if (values.paymentMethod === "sslcommerz") {
        try {
          const { gatewayUrl } = await startOnlinePaymentApi({
            orderId: order._id,
            phone: values.billing.phone,
          });
          window.location.assign(gatewayUrl);
          return;
        } catch {
          navigate("/cart/order-recived?payment=failed");
          return;
        }
      }
      navigate("/cart/order-recived");
    } catch (error) {
      setSubmitError(
        errorMessage(
          error,
          "Your order could not be placed. Please try again.",
        ),
      );
      // The price or the stock may have changed; show what is true now
      quote.refetch();
    }
  };

  if (isLeaving) {
    return (
      <p role="status" className="py-24 text-center texts_18_medium text-head">
        Your order is placed. One moment
      </p>
    );
  }

  const isBusy = isSubmitting || isLeaving;
  const emailField = register("billing.email");

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_400px] lg:gap-16">
      <form
        id="checkout"
        noValidate
        onSubmit={handleSubmit(placeOrder)}
        className="space-y-10"
      >
        {!isLoggedIn && (
          <p className="texts_16_regular text-head">
            Have an account?{" "}
            <Link
              to="/login-register?next=/cart/shoping-and-checkout"
              className="underline underline-offset-4 hover:text-red"
            >
              Log in
            </Link>
          </p>
        )}

        <section
          onBlur={(event) => {
            if (event.target.name === emailField.name) {
              setQuoteEmail(getValues("billing.email"));
            }
          }}
        >
          <h2 className={sectionTitle}>
            {shipDifferent ? "Billing address" : "Delivery address"}
          </h2>
          <AddressFields
            name="billing"
            section="billing"
            register={register}
            errors={errors}
            emailHint={
              isLoggedIn ? undefined : "Needed to track your order later"
            }
          />
          <div className="space-y-3 pt-5 texts_16_regular text-head">
            {!isLoggedIn && (
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  className={checkClass}
                  {...register("createAccount")}
                />
                Create an account with this email
              </label>
            )}
            {createAccount && !isLoggedIn && (
              <Field
                label="Password"
                type="password"
                autoComplete="new-password"
                required
                hint="At least 8 characters"
                className="max-w-[420px] py-2"
                error={errors.password?.message}
                {...register("password")}
              />
            )}
            {isLoggedIn && (
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  className={checkClass}
                  {...register("saveAddress")}
                />
                Save this address to my account
              </label>
            )}
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className={checkClass}
                {...register("shipDifferent")}
              />
              Deliver to a different address
            </label>
          </div>
        </section>

        {shipDifferent && (
          <section>
            <h2 className={sectionTitle}>Delivery address</h2>
            <AddressFields
              name="shipping"
              section="shipping"
              register={register}
              errors={errors}
            />
          </section>
        )}

        <Field
          as="textarea"
          label="Note for your order"
          hint="For example, when to call or where to leave the parcel"
          error={errors.orderNotes?.message}
          {...register("orderNotes")}
        />

        <fieldset>
          <legend className={sectionTitle}>Payment</legend>
          {payments.length === 0 && (
            <p className="texts_16_regular text-red">
              No payment method is available right now. Please contact us to
              order.
            </p>
          )}
          <div className="divide-y divide-footer border border-footer">
            {payments.map((payment) => (
              <div key={payment.key} className="p-5">
                <label className="flex cursor-pointer items-center gap-3 texts_16_medium text-head">
                  <input
                    type="radio"
                    value={payment.key}
                    className={checkClass}
                    {...register("paymentMethod")}
                  />
                  {payment.label}
                </label>
                {paymentMethod === payment.key && payment.instructions && (
                  <p className="whitespace-pre-line pl-7 pt-2 texts_14_regular text-second">
                    {payment.instructions}
                  </p>
                )}
              </div>
            ))}
          </div>
          {errors.paymentMethod && (
            <p className="pt-1 texts_13_regular text-red">
              {errors.paymentMethod.message}
            </p>
          )}
        </fieldset>
      </form>

      <aside
        aria-label="Your order"
        className="border border-footer p-6 lg:sticky lg:top-[108px] lg:self-start lg:p-8"
      >
        <h2 className={sectionTitle}>Your order</h2>
        <OrderLines />
        <div className="pt-5">
          <CouponForm email={quoteEmail} />
        </div>
        {quote.data && (
          <div
            className={`py-4 transition-opacity ${quote.isFetching ? "opacity-60" : ""}`}
          >
            <Totals
              {...quote.data}
              couponCode={quote.data.coupon?.code}
              isDeliveryKnown={quote.data.deliveryLabel !== null}
              total={
                quote.data.deliveryLabel === null
                  ? quote.data.subtotal - quote.data.discount
                  : quote.data.total
              }
            />
          </div>
        )}
        <div role="alert" className="texts_14_regular text-red">
          {submitError ? (
            <p className="pb-4">{submitError}</p>
          ) : (
            quote.isError && (
              <p className="py-4">
                {errorMessage(quote.error, "Your total could not be loaded.")}
              </p>
            )
          )}
          {Object.keys(errors).length > 0 && (
            <p className="pb-4">Some details are missing. Check the form.</p>
          )}
        </div>
        <button
          type="submit"
          form="checkout"
          disabled={
            isBusy || !quote.data || quote.isError || payments.length === 0
          }
          className="btn w-full"
        >
          {isBusy
            ? "Placing order"
            : paymentMethod === "sslcommerz"
              ? "Continue to payment"
              : "Place order"}
        </button>
        {terms && (
          <p className="pt-4 texts_14_regular text-second">
            By ordering you agree to our{" "}
            <Link
              to={`/${terms.slug}`}
              target="_blank"
              className="underline underline-offset-4 hover:text-head"
            >
              {terms.title}
            </Link>
          </p>
        )}
      </aside>
    </div>
  );
};

const ShopCheckout = () => {
  const isHydrated = useHydrated();
  const userId = useAuthStore((state) => state.user?.id);
  const hasItems = useCartStore((state) => state.cartItems.length > 0);
  // The cart empties as the order is placed, while the form is still open
  const [hadItems, setHadItems] = useState(false);
  if (isHydrated && hasItems && !hadItems) setHadItems(true);

  return (
    <PageShell title="Checkout" step={1}>
      {!isHydrated ? (
        <div className="min-h-[600px]" />
      ) : hasItems || hadItems ? (
        <CheckoutForm key={hadItems ? "open" : userId} />
      ) : (
        <EmptyState
          title="Your cart is empty"
          text="Add something before you check out."
          to="/shop"
          action="Shop all"
        />
      )}
    </PageShell>
  );
};

export default ShopCheckout;

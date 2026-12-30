"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaAngleDown } from "react-icons/fa6";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useCartStore from "@/store/cartSlice";
import useAuthStore from "@/store/authSlice";
import {
  createOrderApi,
  getDeliveryChargeApi,
  registerUser,
} from "@/api/apiInstans";

const bdDistricts = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokati",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

const EMPTY_ADDRESS = {};

// ─── Zod Schema ────────────────────────────────────────────────────────────────
const schema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().optional(),
    company: z.string().optional(),
    country: z.string().min(1, "Country is required"),
    streetAddress: z.string().min(1, "Street address is required"),
    streetAddress2: z.string().optional(),
    city: z.string().optional(),
    postcode: z.string().optional(),
    province: z.string().min(1, "District is required"),
    phone: z.string().min(1, "Phone is required"),
    email: z.union([z.literal(""), z.string().email("Invalid email address")]),
    shippingFirstName: z.string().optional(),
    shippingLastName: z.string().optional(),
    shippingCompany: z.string().optional(),
    shippingCountry: z.string().optional(),
    shippingStreetAddress: z.string().optional(),
    shippingStreetAddress2: z.string().optional(),
    shippingCity: z.string().optional(),
    shippingPostcode: z.string().optional(),
    shippingProvince: z.string().optional(),
    shippingPhone: z.string().optional(),
    shippingEmail: z.union([
      z.literal(""),
      z.string().email("Invalid email address"),
    ]),
    accountPassword: z.string().optional(),
    confirmAccountPassword: z.string().optional(),
    orderNotes: z.string().optional(),
    createAccount: z.boolean().optional(),
    shipDifferent: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.createAccount) {
      if (!String(data.email || "").trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["email"],
          message: "Email is required to create an account",
        });
      }

      const password = String(data.accountPassword || "");
      const confirmPassword = String(data.confirmAccountPassword || "");

      if (!password.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["accountPassword"],
          message: "Password is required to create an account",
        });
      } else if (password.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["accountPassword"],
          message: "Password must be at least 8 characters",
        });
      }

      if (!confirmPassword.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["confirmAccountPassword"],
          message: "Please confirm your password",
        });
      } else if (password !== confirmPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["confirmAccountPassword"],
          message: "Passwords do not match",
        });
      }
    }

    if (!data.shipDifferent) return;

    if (!String(data.shippingFirstName || "").trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["shippingFirstName"],
        message: "Shipping first name is required",
      });
    }

    if (!String(data.shippingStreetAddress || "").trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["shippingStreetAddress"],
        message: "Shipping street address is required",
      });
    }

    if (!String(data.shippingProvince || "").trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["shippingProvince"],
        message: "Shipping district is required",
      });
    }

    if (!String(data.shippingPhone || "").trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["shippingPhone"],
        message: "Shipping phone is required",
      });
    }
  });

// ─── Main ShopCheckout ─────────────────────────────────────────────────────────
const ShopCheckout = () => {
  const navigate = useNavigate();
  const { user, accessToken, setAuth } = useAuthStore();
  const cartItems = useCartStore((state) => state.cartItems);
  const resetCart = useCartStore((state) => state.resetCart);
  const [paymentMethod, setPaymentMethod] = useState("bank");
  const [submitError, setSubmitError] = useState("");
  const [deliveryInfo, setDeliveryInfo] = useState({
    amount: 0,
    zone: "outside_dhaka",
    label: "Outside Dhaka",
  });
  const paymentOptions = [
    {
      value: "bank",
      label: "Direct bank transfer",
      description:
        "Make your payment directly into our bank account. Please use your Order ID as the payment reference. Your order will not be shipped until the funds have cleared in our account.",
    },
    {
      value: "cod",
      label: "Cash on delivery",
      description:
        "Pay with cash when your order is delivered to your address.",
    },
  ];

  const savedBilling = user?.billingAddress || EMPTY_ADDRESS;
  const savedShipping = user?.shippingAddress || EMPTY_ADDRESS;

  const hasSavedShippingAddress = Boolean(
    String(savedShipping.streetAddress || "").trim(),
  );

  const isDifferentAddress =
    hasSavedShippingAddress &&
    JSON.stringify({
      firstName: savedBilling.firstName || "",
      lastName: savedBilling.lastName || "",
      company: savedBilling.company || "",
      country: savedBilling.country || "",
      streetAddress: savedBilling.streetAddress || "",
      streetAddress2: savedBilling.streetAddress2 || "",
      city: savedBilling.city || "",
      state: savedBilling.state || "",
      postalCode: savedBilling.postalCode || "",
      phone: savedBilling.phone || "",
      email: savedBilling.email || "",
    }) !==
      JSON.stringify({
        firstName: savedShipping.firstName || "",
        lastName: savedShipping.lastName || "",
        company: savedShipping.company || "",
        country: savedShipping.country || "",
        streetAddress: savedShipping.streetAddress || "",
        streetAddress2: savedShipping.streetAddress2 || "",
        city: savedShipping.city || "",
        state: savedShipping.state || "",
        postalCode: savedShipping.postalCode || "",
        phone: savedShipping.phone || "",
        email: savedShipping.email || "",
      });

  const initialValues = useMemo(
    () => ({
      firstName: savedBilling.firstName || user?.name?.split(" ")[0] || "",
      lastName:
        savedBilling.lastName ||
        user?.name?.split(" ").slice(1).join(" ") ||
        "",
      company: savedBilling.company || "",
      country: savedBilling.country || "BD",
      streetAddress: savedBilling.streetAddress || user?.addressLine1 || "",
      streetAddress2: savedBilling.streetAddress2 || user?.addressLine2 || "",
      city: savedBilling.city || user?.city || "",
      postcode: savedBilling.postalCode || user?.postalCode || "",
      province: savedBilling.state || user?.state || "",
      phone: savedBilling.phone || user?.phone || "",
      email: savedBilling.email || user?.email || "",
      shippingFirstName: savedShipping.firstName || "",
      shippingLastName: savedShipping.lastName || "",
      shippingCompany: savedShipping.company || "",
      shippingCountry: savedShipping.country || "BD",
      shippingStreetAddress: savedShipping.streetAddress || "",
      shippingStreetAddress2: savedShipping.streetAddress2 || "",
      shippingCity: savedShipping.city || "",
      shippingPostcode: savedShipping.postalCode || "",
      shippingProvince: savedShipping.state || "",
      shippingPhone: savedShipping.phone || "",
      shippingEmail: savedShipping.email || "",
      accountPassword: "",
      confirmAccountPassword: "",
      orderNotes: "",
      createAccount: false,
      shipDifferent: isDifferentAddress,
    }),
    [user, savedBilling, savedShipping, isDifferentAddress],
  );

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
  });

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  const watchedCity = watch("city");
  const watchedProvince = watch("province");
  const watchedCreateAccount = watch("createAccount");
  const watchedShipDifferent = watch("shipDifferent");
  const watchedShippingCity = watch("shippingCity");
  const watchedShippingProvince = watch("shippingProvince");

  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  );
  const deliveryCharge = Number(deliveryInfo?.amount || 0);
  const total = subtotal + deliveryCharge;

  useEffect(() => {
    let isCancelled = false;

    const activeCity = watchedShipDifferent ? watchedShippingCity : watchedCity;
    const activeProvince = watchedShipDifferent
      ? watchedShippingProvince
      : watchedProvince;

    if (!activeProvince) {
      setDeliveryInfo({
        amount: 0,
        zone: "outside_dhaka",
        label: "Outside Dhaka",
      });
      return undefined;
    }

    const fetchDeliveryCharge = async () => {
      try {
        const result = await getDeliveryChargeApi({
          city: activeCity,
          district: activeProvince,
        });

        if (isCancelled) return;

        setDeliveryInfo({
          amount: Number(result?.amount || 0),
          zone: result?.zone || "outside_dhaka",
          label: result?.label || "Outside Dhaka",
        });
      } catch (error) {
        if (isCancelled) return;
        setDeliveryInfo({
          amount: 0,
          zone: "outside_dhaka",
          label: "Outside Dhaka",
        });
      }
    };

    fetchDeliveryCharge();

    return () => {
      isCancelled = true;
    };
  }, [
    watchedCity,
    watchedProvince,
    watchedShipDifferent,
    watchedShippingCity,
    watchedShippingProvince,
  ]);

  const onSubmit = async (data) => {
    if (!cartItems.length) {
      setSubmitError("Your cart is empty.");
      return;
    }

    try {
      setSubmitError("");

      let registeredUser = user;
      let activeCustomerType = accessToken ? "registered" : "guest";

      if (!accessToken && data.createAccount) {
        const createdAccount = await registerUser({
          name: [data.firstName, data.lastName]
            .filter(Boolean)
            .join(" ")
            .trim(),
          email: data.email,
          password: data.accountPassword,
        });

        registeredUser = {
          id: createdAccount.id,
          name: createdAccount.name,
          email: createdAccount.email,
          phone: createdAccount.phone,
          role: "user",
        };

        setAuth({
          user: registeredUser,
          accessToken: createdAccount.accessToken,
          refreshToken: createdAccount.refreshToken,
        });

        activeCustomerType = "registered";
      }

      const billingAddress = {
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        company: data.company || "",
        country: data.country || "",
        streetAddress: data.streetAddress || "",
        streetAddress2: data.streetAddress2 || "",
        city: data.city || "",
        province: data.province || "",
        postcode: data.postcode || "",
        phone: data.phone || "",
        email: data.email || "",
      };

      const shippingAddressDetails = data.shipDifferent
        ? {
            firstName: data.shippingFirstName || "",
            lastName: data.shippingLastName || "",
            company: data.shippingCompany || "",
            country: data.shippingCountry || "",
            streetAddress: data.shippingStreetAddress || "",
            streetAddress2: data.shippingStreetAddress2 || "",
            city: data.shippingCity || "",
            province: data.shippingProvince || "",
            postcode: data.shippingPostcode || "",
            phone: data.shippingPhone || "",
            email: data.shippingEmail || "",
          }
        : { ...billingAddress };

      const shippingAddress = [
        shippingAddressDetails.streetAddress,
        shippingAddressDetails.streetAddress2,
        shippingAddressDetails.city,
        shippingAddressDetails.province,
        shippingAddressDetails.postcode,
        shippingAddressDetails.country,
      ]
        .filter(Boolean)
        .join(", ");

      const payload = {
        items: cartItems.map((item) => ({
          product: item.productId || item.id,
          productName: item.title || item.name || "Product",
          quantity: item.quantity,
          price: item.price,
          variantId: item.variantId || "",
          color: item.color || "",
          size: item.size || "",
          sku: item.sku || "",
        })),
        total,
        billingAddress,
        shippingAddressDetails,
        shipToDifferentAddress: Boolean(data.shipDifferent),
        shippingAddress,
        paymentMethod,
        orderNotes: data.orderNotes || "",
        deliveryCharge,
        deliveryZone: deliveryInfo?.zone || "outside_dhaka",
        customerType: activeCustomerType,
        guestCustomer:
          accessToken || data.createAccount
            ? undefined
            : {
                firstName: data.firstName || "",
                lastName: data.lastName || "",
                email: data.email || "",
                phone: data.phone || "",
              },
      };

      const order = await createOrderApi(payload);

      const orderSummary = {
        id: order?._id || order?.id || "",
        subtotal: Number(order?.subtotal || subtotal),
        deliveryCharge: Number(order?.deliveryCharge || deliveryCharge),
        deliveryZone: order?.deliveryZone || deliveryInfo?.zone,
        total: Number(order?.total || total),
        status: order?.status || "pending",
        createdAt: order?.createdAt || new Date().toISOString(),
        paymentMethod: order?.paymentMethod || paymentMethod,
        orderNotes: order?.orderNotes || data.orderNotes || "",
        shippingAddress: order?.shippingAddress || shippingAddress,
        billingAddress: order?.billingAddress || billingAddress,
        shippingAddressDetails:
          order?.shippingAddressDetails || shippingAddressDetails,
        shipToDifferentAddress: Boolean(
          order?.shipToDifferentAddress || data.shipDifferent,
        ),
        items: cartItems.map((item) => ({
          id: item.id,
          title: item.title || item.name,
          quantity: item.quantity,
          price: item.price,
          color: item.color || "",
          size: item.size || "",
          sku: item.sku || "",
        })),
        customer: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
        },
        customerType: order?.customerType || activeCustomerType,
      };

      sessionStorage.setItem("uomo-last-order", JSON.stringify(orderSummary));
      resetCart();
      navigate("/cart/order-recived", { state: { order: orderSummary } });
    } catch (error) {
      setSubmitError(
        error?.response?.data?.message ||
          "Unable to place order right now. Please try again.",
      );
    }
  };

  const inputClass =
    "w-full border-2 border-footer px-5.5 pt-5.25 pb-4 px-4 text-sm text-head outline-none bg-white appearance-none cursor-pointer focus:border-head leading-6";

  return (
    <div className="flex flex-col lg:flex-row gap-15 items-start w-full">
      {/* ── Left: Billing Details ── */}
      <div className="flex-1 w-full max-w-232.5">
        <h2 className="text-[16px] font-medium text-head leading-[100%] mb-6 lg:mb-8.5">
          BILLING DETAILS
        </h2>

        {/* First / Last */}
        <div className="flex gap-4 lg:gap-7.5 mb-4 lg:mb-7.5 w-full">
          <div className="flex-1">
            <input
              {...register("firstName")}
              placeholder="Name *"
              className={inputClass}
            />
            {errors.firstName && (
              <p className="text-red-500 text-[11px] mt-1">
                {errors.firstName.message}
              </p>
            )}
          </div>
          <div className="flex-1">
            <input
              {...register("lastName")}
              placeholder="Last Name (optional)"
              className={inputClass}
            />
          </div>
        </div>

        {/* Company */}
        <div className="mb-4 lg:mb-7.75">
          <input
            {...register("company")}
            placeholder="Company Name (optional)"
            className={inputClass}
          />
        </div>

        {/* Country */}
        <div className="mb-4 relative border border-footer transition-colors">
          <select
            {...register("country")}
            className="w-full pt-5.25 pb-3.75 px-4 text-sm text-head outline-none bg-white appearance-none cursor-pointer border-2 border-transparent focus:border-2 focus:border-head"
          >
            <option value="BD">Bangladesh</option>
          </select>
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-second pointer-events-none">
            <FaAngleDown className="text-[10px]" />
          </span>
        </div>

        {/* District */}
        <div className="mb-4 relative border border-footer transition-colors">
          <select
            {...register("province")}
            className="w-full pt-5.25 pb-3.75 px-4 text-sm text-head outline-none bg-white appearance-none cursor-pointer border-2 border-transparent focus:border-2 focus:border-head"
          >
            <option value="">Select District *</option>
            {bdDistricts.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-second pointer-events-none">
            <FaAngleDown className="text-[10px]" />
          </span>
          {errors.province && (
            <p className="text-red-500 text-[11px] mt-1 px-4 pb-2">
              {errors.province.message}
            </p>
          )}
        </div>

        {/* Street Address */}
        <div className="mb-4 flex flex-col gap-2.5">
          <div>
            <input
              {...register("streetAddress")}
              placeholder="Street Address *"
              className={inputClass}
            />
            {errors.streetAddress && (
              <p className="text-red-500 text-[11px] mt-1">
                {errors.streetAddress.message}
              </p>
            )}
          </div>
          <input
            {...register("streetAddress2")}
            placeholder=""
            className={inputClass}
          />
        </div>

        {/* Town / City */}
        <div className="mb-4">
          <input
            {...register("city")}
            placeholder="Town / City (optional)"
            className={inputClass}
          />
        </div>

        {/* Postcode */}
        <div className="mb-4">
          <input
            {...register("postcode")}
            placeholder="Postcode / ZIP (optional)"
            className={inputClass}
          />
        </div>

        {/* Phone */}
        <div className="mb-4">
          <input
            {...register("phone")}
            placeholder="Phone *"
            className={inputClass}
          />
          {errors.phone && (
            <p className="text-red-500 text-[11px] mt-1">
              {errors.phone.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="mb-6">
          <input
            {...register("email")}
            type="email"
            placeholder="Your Mail (optional)"
            className={inputClass}
          />
          {errors.email && (
            <p className="text-red-500 text-[11px] mt-1">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Checkboxes */}
        <div className="flex flex-col gap-2 mb-6.5">
          {[
            ...(!accessToken
              ? [{ name: "createAccount", label: "CREATE AN ACCOUNT?" }]
              : []),
            { name: "shipDifferent", label: "SHIP TO A DIFFERENT ADDRESS?" },
          ].map((cb) => (
            <label
              key={cb.name}
              className="flex items-center gap-3.25 cursor-pointer"
            >
              <input
                type="checkbox"
                {...register(cb.name)}
                className="w-4 h-4 border border-footer rounded-none accent-head cursor-pointer shrink-0"
              />
              <span className="text-sm text-head font-medium">{cb.label}</span>
            </label>
          ))}
        </div>

        {!accessToken && watchedCreateAccount ? (
          <div className="mb-6.5 border border-footer px-4 py-5 sm:px-5.5 sm:py-6">
            <h3 className="text-[14px] font-medium text-head leading-[100%] mb-4">
              ACCOUNT DETAILS
            </h3>

            <div className="mb-4">
              <input
                {...register("accountPassword")}
                type="password"
                placeholder="Account Password *"
                className={inputClass}
              />
              {errors.accountPassword && (
                <p className="text-red-500 text-[11px] mt-1">
                  {errors.accountPassword.message}
                </p>
              )}
            </div>

            <div>
              <input
                {...register("confirmAccountPassword")}
                type="password"
                placeholder="Confirm Password *"
                className={inputClass}
              />
              {errors.confirmAccountPassword && (
                <p className="text-red-500 text-[11px] mt-1">
                  {errors.confirmAccountPassword.message}
                </p>
              )}
            </div>
          </div>
        ) : null}

        {watchedShipDifferent ? (
          <div className="mb-6.5 border border-footer px-4 py-5 sm:px-5.5 sm:py-6">
            <h3 className="text-[14px] font-medium text-head leading-[100%] mb-4">
              SHIPPING ADDRESS
            </h3>

            <div className="flex gap-4 lg:gap-7.5 mb-4 w-full">
              <div className="flex-1">
                <input
                  {...register("shippingFirstName")}
                  placeholder="Shipping Name *"
                  className={inputClass}
                />
                {errors.shippingFirstName && (
                  <p className="text-red-500 text-[11px] mt-1">
                    {errors.shippingFirstName.message}
                  </p>
                )}
              </div>
              <div className="flex-1">
                <input
                  {...register("shippingLastName")}
                  placeholder="Shipping Last Name (optional)"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mb-4">
              <input
                {...register("shippingCompany")}
                placeholder="Shipping Company Name (optional)"
                className={inputClass}
              />
            </div>

            <div className="mb-4 relative border border-footer transition-colors">
              <select
                {...register("shippingCountry")}
                className="w-full pt-5.25 pb-3.75 px-4 text-sm text-head outline-none bg-white appearance-none cursor-pointer border-2 border-transparent focus:border-2 focus:border-head"
              >
                <option value="BD">Bangladesh</option>
              </select>
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-second pointer-events-none">
                <FaAngleDown className="text-[10px]" />
              </span>
            </div>

            <div className="mb-4 relative border border-footer transition-colors">
              <select
                {...register("shippingProvince")}
                className="w-full pt-5.25 pb-3.75 px-4 text-sm text-head outline-none bg-white appearance-none cursor-pointer border-2 border-transparent focus:border-2 focus:border-head"
              >
                <option value="">Select Shipping District *</option>
                {bdDistricts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-second pointer-events-none">
                <FaAngleDown className="text-[10px]" />
              </span>
              {errors.shippingProvince && (
                <p className="text-red-500 text-[11px] mt-1 px-4 pb-2">
                  {errors.shippingProvince.message}
                </p>
              )}
            </div>

            <div className="mb-4 flex flex-col gap-2.5">
              <div>
                <input
                  {...register("shippingStreetAddress")}
                  placeholder="Shipping Street Address *"
                  className={inputClass}
                />
                {errors.shippingStreetAddress && (
                  <p className="text-red-500 text-[11px] mt-1">
                    {errors.shippingStreetAddress.message}
                  </p>
                )}
              </div>
              <input
                {...register("shippingStreetAddress2")}
                placeholder=""
                className={inputClass}
              />
            </div>

            <div className="mb-4">
              <input
                {...register("shippingCity")}
                placeholder="Shipping Town / City (optional)"
                className={inputClass}
              />
            </div>

            <div className="mb-4">
              <input
                {...register("shippingPostcode")}
                placeholder="Shipping Postcode / ZIP (optional)"
                className={inputClass}
              />
            </div>

            <div className="mb-4">
              <input
                {...register("shippingPhone")}
                placeholder="Shipping Phone *"
                className={inputClass}
              />
              {errors.shippingPhone && (
                <p className="text-red-500 text-[11px] mt-1">
                  {errors.shippingPhone.message}
                </p>
              )}
            </div>

            <div>
              <input
                {...register("shippingEmail")}
                type="email"
                placeholder="Shipping Email (optional)"
                className={inputClass}
              />
              {errors.shippingEmail && (
                <p className="text-red-500 text-[11px] mt-1">
                  {errors.shippingEmail.message}
                </p>
              )}
            </div>
          </div>
        ) : null}

        {/* Order Notes */}
        <textarea
          {...register("orderNotes")}
          placeholder="Order Notes (optional)"
          rows={5}
          className="w-full border border-footer px-5.25 pt-5 pb-30 text-sm text-head placeholder:text-second outline-none focus:border-head transition-colors bg-white resize-none"
        />
      </div>

      {/* ── Right: Your Order ── */}
      <div className="shrink-0 w-full md:max-w-full lg:w-auto lg:max-w-105">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="border border-head px-10.25 pt-9.5 pb-5.5"
        >
          <h3 className="text-[16px] font-medium leading-[100%] mb-8">
            YOUR ORDER
          </h3>

          {/* Header row */}
          <div className="flex justify-between border-b border-footer pb-3 mb-3">
            <span className="texts_14_medium">PRODUCT</span>
            <span className="texts_14_medium">SUBTOTAL</span>
          </div>

          {/* Items */}
          {cartItems.map((item) => (
            <div key={item.id} className="flex justify-between py-3.25">
              <span className="texts_14_medium text-second">
                {item.title} x{item.quantity}
              </span>
              <span className="texts_14_medium text-second flex items-center">
                BDT {(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}

          {/* Subtotal */}
          <div className="flex justify-between border-t border-footer pt-5 pb-3.25 mt-0.75">
            <span className="texts_14_medium">SUBTOTAL</span>
            <span className="texts_14_medium flex items-center">
              BDT {subtotal.toFixed(2)}
            </span>
          </div>

          <div className="flex justify-between border-t border-footer pt-3.5 pb-3.25">
            <span className="texts_14_medium">
              DELIVERY ({deliveryInfo.label})
            </span>
            <span className="texts_14_medium flex items-center">
              BDT {deliveryCharge.toFixed(2)}
            </span>
          </div>

          {/* Total */}
          <div className="flex justify-between border-t border-footer pt-3.75">
            <span className="texts_14_medium">TOTAL</span>
            <span className="texts_14_medium">BDT {total.toFixed(2)}</span>
          </div>
        </motion.div>

        {/* Payment Methods */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="border border-footer pl-10.5 pr-7.75 pt-10.5 pb-6.5 mt-5"
        >
          {paymentOptions.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 cursor-pointer mb-3"
            >
              <div className="relative w-4 h-4 rounded-full border-2 border-head flex items-center justify-center shrink-0">
                <div
                  className={`w-2 h-2 rounded-full bg-head transition-opacity ${paymentMethod === opt.value ? "opacity-100" : "opacity-0"}`}
                />
              </div>
              <input
                type="radio"
                name="payment"
                value={opt.value}
                checked={paymentMethod === opt.value}
                onChange={() => setPaymentMethod(opt.value)}
                className="hidden"
              />
              <span className="text-sm text-head font-medium leading-6">
                {opt.label}
              </span>
            </label>
          ))}

          {paymentOptions
            .filter((option) => option.value === paymentMethod)
            .map((option) => (
              <p
                key={option.value}
                className="texts_14_regular mb-4 pl-7.75 max-w-73.5"
              >
                {option.description}
              </p>
            ))}

          <p className="text-[12px] text-head leading-6 mt-2 max-w-86.75">
            Your personal data will be used to process your order, support your
            experience throughout this website, and for other purposes described
            in our{" "}
            <Link to="/privacy" className="text-second">
              privacy policy
            </Link>
            .
          </p>
        </motion.div>

        {submitError && (
          <p className="mt-4 text-[13px] text-red-500">{submitError}</p>
        )}

        {/* Place Order Button */}
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting || cartItems.length === 0}
          className="mt-5 w-full block text-center pt-5.25 pb-3.75 bg-head text-white text-sm font-medium leading-6 hover:bg-[#DB4444] transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? "Placing Order..." : "PLACE ORDER"}
        </button>
      </div>
    </div>
  );
};

export default ShopCheckout;

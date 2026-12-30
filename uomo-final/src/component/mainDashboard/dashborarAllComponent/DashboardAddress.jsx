"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getMe, updateMeApi } from "@/api/apiInstans";
import useAuthStore from "@/store/authSlice";

const emptyAddress = {
  firstName: "",
  lastName: "",
  company: "",
  streetAddress: "",
  streetAddress2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
  phone: "",
  email: "",
};

const DashboardAddress = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [billingAddress, setBillingAddress] = useState(emptyAddress);
  const [shippingAddress, setShippingAddress] = useState(emptyAddress);
  const [editMode, setEditMode] = useState({ billing: false, shipping: false });
  const [isSaving, setIsSaving] = useState({ billing: false, shipping: false });
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const hydrateAddress = (address, fallback = {}) => ({
    ...emptyAddress,
    ...fallback,
    ...(address || {}),
  });

  const loadProfile = async () => {
    if (!accessToken) {
      setIsLoading(false);
      return;
    }

    {
      !accessToken ? (
        <p className="texts_14_regular mb-8 text-second">
          Please log in to view and edit your billing and shipping addresses.
        </p>
      ) : null;
    }
    try {
      setIsLoading(true);
      setError("");

      const profile = await getMe();
      const fallbackFromLegacy = {
        firstName: profile?.name?.split(" ")[0] || "",
        lastName: profile?.name?.split(" ").slice(1).join(" ") || "",
        streetAddress: profile?.addressLine1 || "",
        streetAddress2: profile?.addressLine2 || "",
        city: profile?.city || "",
        state: profile?.state || "",
        postalCode: profile?.postalCode || "",
        country: profile?.country || "",
        phone: profile?.phone || "",
        email: profile?.email || "",
      };

      const nextBilling = hydrateAddress(
        profile?.billingAddress,
        fallbackFromLegacy,
      );
      const nextShipping = hydrateAddress(
        profile?.shippingAddress,
        fallbackFromLegacy,
      );

      setBillingAddress(nextBilling);
      setShippingAddress(nextShipping);
      setUser(profile);
    } catch (loadError) {
      setError(
        loadError?.response?.data?.message || "Failed to load addresses",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [accessToken]);

  const formatAddressLines = (address) => {
    const fullName = [address.firstName, address.lastName]
      .filter(Boolean)
      .join(" ");
    const street = [address.streetAddress, address.streetAddress2]
      .filter(Boolean)
      .join(", ");
    const cityStateZip = [address.city, address.state, address.postalCode]
      .filter(Boolean)
      .join(", ");

    return [
      fullName || "-",
      street || "-",
      [cityStateZip, address.country].filter(Boolean).join(" | ") || "-",
      address.email || "-",
      address.phone || "-",
    ];
  };

  const cards = useMemo(
    () => [
      {
        key: "billing",
        type: "BILLING ADDRESS",
        value: billingAddress,
        setValue: setBillingAddress,
      },
      {
        key: "shipping",
        type: "SHIPPING ADDRESS",
        value: shippingAddress,
        setValue: setShippingAddress,
      },
    ],
    [billingAddress, shippingAddress],
  );

  const handleFieldChange = (kind, field, value) => {
    if (kind === "billing") {
      setBillingAddress((prev) => ({ ...prev, [field]: value }));
      return;
    }

    setShippingAddress((prev) => ({ ...prev, [field]: value }));
  };

  const validateAddress = (address, typeLabel) => {
    if (!String(address.firstName || "").trim()) {
      return `${typeLabel}: First name is required`;
    }
    if (!String(address.streetAddress || "").trim()) {
      return `${typeLabel}: Street address is required`;
    }
    if (!String(address.country || "").trim()) {
      return `${typeLabel}: Country is required`;
    }
    if (!String(address.phone || "").trim()) {
      return `${typeLabel}: Phone is required`;
    }

    return "";
  };

  const handleSave = async (kind) => {
    const typeLabel =
      kind === "billing" ? "Billing Address" : "Shipping Address";
    const targetAddress = kind === "billing" ? billingAddress : shippingAddress;

    const validationMessage = validateAddress(targetAddress, typeLabel);
    if (validationMessage) {
      setError(validationMessage);
      setMessage("");
      return;
    }

    try {
      setIsSaving((prev) => ({ ...prev, [kind]: true }));
      setError("");
      setMessage("");

      const payload = {
        billingAddress,
        shippingAddress,
      };

      const updated = await updateMeApi(payload);
      setUser({ ...(user || {}), ...updated });
      setEditMode((prev) => ({ ...prev, [kind]: false }));
      setMessage(`${typeLabel} updated successfully`);
    } catch (saveError) {
      setError(
        saveError?.response?.data?.message || `Failed to update ${typeLabel}`,
      );
    } finally {
      setIsSaving((prev) => ({ ...prev, [kind]: false }));
    }
  };

  const inputClass =
    "w-full border border-[#c8dde9] px-3 py-2 text-[13px] text-head outline-none focus:border-head";

  return (
    <section className="mt-6 sm:mt-10 lg:mt-25 px-4 sm:px-6 lg:ml-5 lg:px-0">
      <div className="w-full lg:w-216.75">
        {/* Heading */}
        <p className="texts_14_regular mb-8 sm:mb-10 lg:mb-15.25">
          The following addresses will be used on the checkout page by default.
        </p>

        {error ? (
          <p className="text-[13px] text-red-500 mb-4">{error}</p>
        ) : null}
        {message ? (
          <p className="text-[13px] text-green-600 mb-4">{message}</p>
        ) : null}

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 lg:gap-[91px]">
          {cards.map((card) => (
            <div key={card.key} className="p-4 sm:p-5 border border-[#f0f0f0]">
              {/* Card Header */}
              <div className="flex justify-between items-center mb-4">
                <span className="text-[13px] font-bold tracking-[0.08em]">
                  {card.type}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setEditMode((prev) => ({
                      ...prev,
                      [card.key]: !prev[card.key],
                    }))
                  }
                  className="text-[12px] font-semibold tracking-[0.05em] border-b border-black cursor-pointer hover:opacity-60 transition-opacity"
                >
                  {editMode[card.key] ? "CANCEL" : "EDIT"}
                </button>
              </div>

              {isLoading ? (
                <p className="text-[14px] text-second">Loading...</p>
              ) : editMode[card.key] ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={card.value.firstName}
                      onChange={(e) =>
                        handleFieldChange(card.key, "firstName", e.target.value)
                      }
                      placeholder="First Name *"
                      className={inputClass}
                    />
                    <input
                      value={card.value.lastName}
                      onChange={(e) =>
                        handleFieldChange(card.key, "lastName", e.target.value)
                      }
                      placeholder="Last Name"
                      className={inputClass}
                    />
                  </div>
                  <input
                    value={card.value.company}
                    onChange={(e) =>
                      handleFieldChange(card.key, "company", e.target.value)
                    }
                    placeholder="Company"
                    className={inputClass}
                  />
                  <input
                    value={card.value.streetAddress}
                    onChange={(e) =>
                      handleFieldChange(
                        card.key,
                        "streetAddress",
                        e.target.value,
                      )
                    }
                    placeholder="Street Address *"
                    className={inputClass}
                  />
                  <input
                    value={card.value.streetAddress2}
                    onChange={(e) =>
                      handleFieldChange(
                        card.key,
                        "streetAddress2",
                        e.target.value,
                      )
                    }
                    placeholder="Street Address 2"
                    className={inputClass}
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      value={card.value.city}
                      onChange={(e) =>
                        handleFieldChange(card.key, "city", e.target.value)
                      }
                      placeholder="City"
                      className={inputClass}
                    />
                    <input
                      value={card.value.state}
                      onChange={(e) =>
                        handleFieldChange(card.key, "state", e.target.value)
                      }
                      placeholder="State"
                      className={inputClass}
                    />
                    <input
                      value={card.value.postalCode}
                      onChange={(e) =>
                        handleFieldChange(
                          card.key,
                          "postalCode",
                          e.target.value,
                        )
                      }
                      placeholder="ZIP"
                      className={inputClass}
                    />
                  </div>
                  <input
                    value={card.value.country}
                    onChange={(e) =>
                      handleFieldChange(card.key, "country", e.target.value)
                    }
                    placeholder="Country *"
                    className={inputClass}
                  />
                  <input
                    value={card.value.email}
                    onChange={(e) =>
                      handleFieldChange(card.key, "email", e.target.value)
                    }
                    placeholder="Email"
                    className={inputClass}
                  />
                  <input
                    value={card.value.phone}
                    onChange={(e) =>
                      handleFieldChange(card.key, "phone", e.target.value)
                    }
                    placeholder="Phone *"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => handleSave(card.key)}
                    disabled={isSaving[card.key]}
                    className="mt-2 bg-head text-white px-4 py-2 text-[12px] tracking-[0.05em] hover:opacity-90 disabled:opacity-60"
                  >
                    {isSaving[card.key] ? "SAVING..." : "SAVE"}
                  </button>
                </div>
              ) : (
                <>
                  {formatAddressLines(card.value).map((line, idx) => (
                    <p
                      key={`${card.key}-${idx}`}
                      className={`text-[14px] ${idx === 2 ? "mb-4" : "mb-1"}`}
                    >
                      {line}
                    </p>
                  ))}
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DashboardAddress;

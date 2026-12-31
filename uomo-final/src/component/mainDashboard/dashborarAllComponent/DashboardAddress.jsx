"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { updateMeApi } from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import AddressFields from "@/component/shopMain/shopPage/AddressFields";
import {
  addressLines,
  addressSchema,
  fromSavedAddress,
  toSavedAddress,
} from "@/lib/address";
import useAuthStore from "@/store/authSlice";
import { toast } from "@/store/toast";
import PageTitle from "../PageTitle";

const schema = z.object({ address: addressSchema });

const AddressForm = ({ field, user, onDone }) => {
  const setUser = useAuthStore((state) => state.setUser);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { address: fromSavedAddress(user[field], user) },
  });

  const save = async ({ address }) => {
    try {
      setUser(await updateMeApi({ [field]: toSavedAddress(address) }));
      toast("Address saved");
      onDone();
    } catch (saveError) {
      setError(errorMessage(saveError, "The address could not be saved."));
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(save)} className="pt-2">
      <AddressFields
        name="address"
        section={field === "billingAddress" ? "billing" : "shipping"}
        register={register}
        errors={errors}
      />
      {error && (
        <p role="alert" className="pt-4 texts_14_regular text-red">
          {error}
        </p>
      )}
      <div className="flex gap-3 pt-6">
        <button type="submit" disabled={isSubmitting} className="btn">
          Save address
        </button>
        <button type="button" onClick={onDone} className="btn btn-outline">
          Cancel
        </button>
      </div>
    </form>
  );
};

const DashboardAddress = () => {
  const user = useAuthStore((state) => state.user);
  const [editing, setEditing] = useState(null);

  return (
    <>
      <PageTitle title="Addresses" text="Filled in for you at checkout." />
      <div className={`grid gap-6 ${editing ? "" : "md:grid-cols-2"}`}>
        {[
          ["billingAddress", "Billing address"],
          ["shippingAddress", "Delivery address, if different"],
        ].map(([field, title]) => {
          const isSaved = Boolean(user[field]?.streetAddress);
          return (
            <section key={field} className="border border-footer p-6">
              <div className="flex items-baseline justify-between gap-4 pb-3">
                <h2 className="texts_18_medium text-head">{title}</h2>
                {editing !== field && (
                  <button
                    type="button"
                    onClick={() => setEditing(field)}
                    aria-label={`${isSaved ? "Edit" : "Add"} ${title.toLowerCase()}`}
                    className="texts_14_medium text-head underline underline-offset-4 hover:text-red"
                  >
                    {isSaved ? "Edit" : "Add"}
                  </button>
                )}
              </div>
              {editing === field ? (
                <AddressForm
                  field={field}
                  user={user}
                  onDone={() => setEditing(null)}
                />
              ) : isSaved ? (
                <address className="not-italic texts_16_regular text-head">
                  {addressLines(user[field]).map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              ) : (
                <p className="texts_16_regular text-second">
                  Nothing saved yet
                </p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
};

export default DashboardAddress;

"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { changePasswordApi, updateMeApi } from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import Field from "@/component/common/Field";
import useAuthStore from "@/store/authSlice";
import { toast } from "@/store/toast";
import PageTitle from "../PageTitle";

const DetailsForm = () => {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
  });
  const set = (key) => (event) =>
    setForm({ ...form, [key]: event.target.value });

  const mutation = useMutation({
    mutationFn: () => updateMeApi(form),
    onSuccess: (profile) => {
      setUser(profile);
      toast("Your details are saved");
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        mutation.mutate();
      }}
      className="space-y-5"
    >
      <Field
        label="Name"
        required
        autoComplete="name"
        value={form.name}
        onChange={set("name")}
      />
      <Field
        label="Email"
        type="email"
        autoComplete="email"
        value={form.email}
        onChange={set("email")}
      />
      <Field
        label="Phone"
        type="tel"
        autoComplete="tel"
        value={form.phone}
        onChange={set("phone")}
      />
      {mutation.isError && (
        <p role="alert" className="texts_14_regular text-red">
          {errorMessage(mutation.error, "Your details could not be saved.")}
        </p>
      )}
      <button
        type="submit"
        disabled={mutation.isPending || !form.name.trim()}
        className="btn"
      >
        Save details
      </button>
    </form>
  );
};

const NO_PASSWORDS = { currentPassword: "", newPassword: "", confirmation: "" };

const PasswordForm = () => {
  const setTokens = useAuthStore((state) => state.setTokens);
  const [form, setForm] = useState(NO_PASSWORDS);
  const set = (key) => (event) =>
    setForm({ ...form, [key]: event.target.value });
  const isMismatch =
    form.confirmation !== "" && form.confirmation !== form.newPassword;

  const mutation = useMutation({
    mutationFn: () =>
      changePasswordApi({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      }),
    onSuccess: (tokens) => {
      // Every other device is signed out; this one carries on with new tokens
      setTokens(tokens);
      setForm(NO_PASSWORDS);
      toast("Your password is changed");
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (form.confirmation === form.newPassword) mutation.mutate();
      }}
      className="space-y-5"
    >
      <Field
        label="Current password"
        type="password"
        required
        autoComplete="current-password"
        value={form.currentPassword}
        onChange={set("currentPassword")}
      />
      <Field
        label="New password"
        type="password"
        required
        minLength={8}
        hint="At least 8 characters"
        autoComplete="new-password"
        value={form.newPassword}
        onChange={set("newPassword")}
      />
      <Field
        label="New password again"
        type="password"
        required
        autoComplete="new-password"
        error={isMismatch ? "The passwords do not match" : ""}
        value={form.confirmation}
        onChange={set("confirmation")}
      />
      {mutation.isError && (
        <p role="alert" className="texts_14_regular text-red">
          {errorMessage(mutation.error, "Your password could not be changed.")}
        </p>
      )}
      <button
        type="submit"
        disabled={
          mutation.isPending ||
          isMismatch ||
          !form.currentPassword ||
          form.newPassword.length < 8 ||
          !form.confirmation
        }
        className="btn"
      >
        Change password
      </button>
    </form>
  );
};

const DashboardAccDetails = () => (
  <>
    <PageTitle title="Account details" />
    <div className="max-w-[520px] space-y-12">
      <DetailsForm />
      <section>
        <h2 className="pb-5 texts_18_medium text-head">Password</h2>
        <PasswordForm />
      </section>
    </div>
  </>
);

export default DashboardAccDetails;

"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { forgotPasswordApi, resetPasswordApi } from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import Field from "@/component/common/Field";

const Shell = ({ title, intro, children }) => (
  <section className="mx-auto w-full max-w-[520px] px-4 py-12 lg:py-20">
    <h1 className="head_35_bold pb-4 text-center text-head">{title}</h1>
    <p className="pb-8 text-center texts_14_regular text-second">{intro}</p>
    {children}
    <p className="pt-6 text-center">
      <Link
        to="/login-register"
        className="texts_14_regular text-head underline"
      >
        Back to log in
      </Link>
    </p>
  </section>
);

const Feedback = ({ error, message }) => (
  <p
    role="status"
    className={`min-h-6 texts_14_regular ${error ? "text-red" : "text-head"}`}
  >
    {error || message}
  </p>
);

const messageFrom = (mutation, fallback) =>
  mutation.isError ? errorMessage(mutation.error, fallback) : "";

const SubmitButton = ({ pending, children }) => (
  <button type="submit" disabled={pending} className="btn w-full">
    {pending ? "Please wait" : children}
  </button>
);

export const ForgotPasswordForm = () => {
  const [email, setEmail] = useState("");
  const mutation = useMutation({ mutationFn: forgotPasswordApi });

  return (
    <Shell
      title="Reset your password"
      intro="Enter the email on your account and we will send you a reset link."
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          mutation.mutate(email.trim());
        }}
      >
        <Field
          label="Email address"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Feedback
          error={messageFrom(mutation, "Could not send the reset link.")}
          message={mutation.data?.message}
        />
        <SubmitButton pending={mutation.isPending}>Send link</SubmitButton>
      </form>
    </Shell>
  );
};

export const ResetPasswordForm = ({ token }) => {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const mutation = useMutation({ mutationFn: resetPasswordApi });

  const handleSubmit = (event) => {
    event.preventDefault();
    const differs = password !== confirmation;
    setMismatch(differs);
    if (!differs) mutation.mutate({ token, password });
  };

  if (mutation.isSuccess) {
    return <Shell title="Password changed" intro={mutation.data.message} />;
  }

  return (
    <Shell title="Choose a new password" intro="Use at least 8 characters.">
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field
          label="New password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Field
          label="Confirm new password"
          type="password"
          required
          autoComplete="new-password"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
        />
        <Feedback
          error={
            mismatch
              ? "The passwords do not match"
              : messageFrom(mutation, "Could not update your password.")
          }
        />
        <SubmitButton pending={mutation.isPending}>Save password</SubmitButton>
      </form>
    </Shell>
  );
};

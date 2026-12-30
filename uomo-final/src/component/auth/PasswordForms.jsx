"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { forgotPasswordApi, resetPasswordApi } from "@/api/apiInstans";

const inputClass =
  "w-full border-2 border-footer px-4 py-4 texts_14_regular text-head outline-none focus:border-head";

const Shell = ({ title, intro, children }) => (
  <section className="mx-auto mt-[85px] w-full max-w-[560px] px-4 py-16 lg:py-24">
    <h1 className="head_35_bold pb-4 text-center text-head">{title}</h1>
    <p className="pb-8 text-center texts_14_regular text-second">{intro}</p>
    {children}
    <p className="pt-6 text-center">
      <Link to="/login-register" className="texts_14_regular text-head underline">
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
  mutation.isError
    ? mutation.error?.response?.data?.message || fallback
    : "";

const SubmitButton = ({ pending, children }) => (
  <button
    type="submit"
    disabled={pending}
    className="w-full cursor-pointer bg-head py-5 texts_14_medium text-white disabled:opacity-50"
  >
    {pending ? "PLEASE WAIT..." : children}
  </button>
);

export const ForgotPasswordForm = () => {
  const [email, setEmail] = useState("");
  const mutation = useMutation({ mutationFn: forgotPasswordApi });

  return (
    <Shell
      title="Reset Your Password"
      intro="Enter the email on your account and we will send you a reset link."
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          mutation.mutate(email.trim());
        }}
      >
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-label="Email address"
          placeholder="Email address"
          className={inputClass}
        />
        <Feedback
          error={messageFrom(mutation, "Could not send the reset link.")}
          message={mutation.data?.message}
        />
        <SubmitButton pending={mutation.isPending}>SEND LINK</SubmitButton>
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
    return <Shell title="Password Updated" intro={mutation.data.message} />;
  }

  return (
    <Shell title="Choose a New Password" intro="Use at least 6 characters.">
      <form className="space-y-4" onSubmit={handleSubmit}>
        <input
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-label="New password"
          placeholder="New password"
          className={inputClass}
        />
        <input
          type="password"
          required
          autoComplete="new-password"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          aria-label="Confirm new password"
          placeholder="Confirm new password"
          className={inputClass}
        />
        <Feedback
          error={
            mismatch
              ? "The passwords do not match."
              : messageFrom(mutation, "Could not update your password.")
          }
        />
        <SubmitButton pending={mutation.isPending}>SAVE PASSWORD</SubmitButton>
      </form>
    </Shell>
  );
};

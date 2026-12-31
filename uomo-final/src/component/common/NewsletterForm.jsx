"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { subscribeNewsletterApi } from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";

const NewsletterForm = ({ source, onDone }) => {
  const [email, setEmail] = useState("");
  const mutation = useMutation({
    mutationFn: () => subscribeNewsletterApi({ email: email.trim(), source }),
    onSuccess: () => {
      setEmail("");
      onDone?.();
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        mutation.mutate();
      }}
      className="w-full"
    >
      <div className="flex border border-[#8c8c8c] bg-white focus-within:border-head">
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-label="Email address"
          placeholder="Your email address"
          className="h-14 min-w-0 flex-1 px-4 text-[16px] text-head outline-none placeholder:text-second"
        />
        <button
          type="submit"
          disabled={mutation.isPending}
          className="px-5 texts_14_medium uppercase text-head hover:text-red disabled:opacity-50"
        >
          {mutation.isPending ? "Joining" : "Join"}
        </button>
      </div>
      <p
        role="status"
        className={`min-h-6 pt-2 texts_13_regular ${mutation.isError ? "text-red" : ""}`}
      >
        {mutation.isError && errorMessage(mutation.error)}
        {mutation.isSuccess &&
          (mutation.data?.message || "Thanks for subscribing.")}
      </p>
    </form>
  );
};

export default NewsletterForm;

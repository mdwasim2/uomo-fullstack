"use client";

import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import Container from "@/component/common/Container";
import Field from "@/component/common/Field";
import useHydrated from "@/coustomHook/useHydrated";
import { startSession } from "@/lib/session";
import { usePublishedPages } from "@/lib/settingsContext";
import useAuthStore, { selectIsLoggedIn } from "@/store/authSlice";

const PasswordField = (props) => {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? FiEyeOff : FiEye;
  return (
    <div className="relative">
      <Field required type={isVisible ? "text" : "password"} {...props} />
      <button
        type="button"
        aria-label={isVisible ? "Hide password" : "Show password"}
        onClick={() => setIsVisible(!isVisible)}
        className="absolute right-1 top-1 flex h-12 w-12 items-center justify-center bg-white text-second hover:text-head"
      >
        <Icon size={18} />
      </button>
    </div>
  );
};

const ErrorNote = ({ mutation, fallback }) => (
  <p role="alert" className="texts_14_regular text-red">
    {mutation.isError && errorMessage(mutation.error, fallback)}
  </p>
);

const LoginForm = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const mutation = useMutation({
    mutationFn: async () => {
      const session = await loginUser({
        identifier: identifier.trim(),
        password,
      });
      await startSession(session);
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
        label="Email or phone number"
        required
        autoComplete="username"
        value={identifier}
        onChange={(event) => setIdentifier(event.target.value)}
      />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <ErrorNote mutation={mutation} fallback="You could not be logged in." />
      <button
        type="submit"
        disabled={mutation.isPending || !identifier.trim() || !password}
        className="btn w-full"
      >
        Log in
      </button>
      <p className="text-center">
        <Link
          to="/lost-password"
          className="texts_14_regular text-head underline underline-offset-4 hover:text-red"
        >
          Forgot your password?
        </Link>
      </p>
    </form>
  );
};

const RegisterForm = () => {
  const [form, setForm] = useState({ name: "", contact: "", password: "" });
  const privacy = usePublishedPages().find(({ slug }) => /privacy/.test(slug));
  const set = (key) => (event) =>
    setForm({ ...form, [key]: event.target.value });

  const mutation = useMutation({
    mutationFn: async () => {
      const contact = form.contact.trim();
      const session = await registerUser({
        name: form.name.trim(),
        [contact.includes("@") ? "email" : "phone"]: contact,
        password: form.password,
      });
      await startSession(session);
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
        label="Email or phone number"
        required
        autoComplete="email"
        hint="With an email you can reset your password yourself"
        value={form.contact}
        onChange={set("contact")}
      />
      <PasswordField
        label="Password"
        autoComplete="new-password"
        minLength={8}
        hint="At least 8 characters"
        value={form.password}
        onChange={set("password")}
      />
      <ErrorNote
        mutation={mutation}
        fallback="Your account could not be created."
      />
      <button
        type="submit"
        disabled={
          mutation.isPending ||
          !form.name.trim() ||
          !form.contact.trim() ||
          form.password.length < 8
        }
        className="btn w-full"
      >
        Create account
      </button>
      {privacy && (
        <p className="text-center texts_14_regular text-second">
          <Link
            to={`/${privacy.slug}`}
            className="underline underline-offset-4 hover:text-head"
          >
            {privacy.title}
          </Link>
        </p>
      )}
    </form>
  );
};

const RegiLog = () => {
  const navigate = useNavigate();
  const query = useSearchParams();
  const [tab, setTab] = useState(
    query.get("tab") === "register" ? "register" : "login",
  );
  const isHydrated = useHydrated();
  const wasLoggedIn = useAuthStore(selectIsLoggedIn);
  // Only paths on this site, so a link cannot send people elsewhere
  const next = query.get("next") || "";
  const destination = /^\/(?![/\\])/.test(next) ? next : "/dashboard";

  // Someone who is already logged in has nothing to do here
  useEffect(() => {
    if (isHydrated && wasLoggedIn) navigate(destination, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- navigate is new on every render
  }, [isHydrated, wasLoggedIn, destination]);

  return (
    <Container className="pb-16 pt-10 lg:pb-24 lg:pt-16">
      <div className="mx-auto max-w-[460px]">
        <h1 className="sr-only">Log in or register</h1>
        <div role="group" className="mb-8 grid grid-cols-2">
          {[
            ["login", "Log in"],
            ["register", "Register"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
              className={`border-b-2 pb-3 texts_18_medium ${tab === key ? "border-head text-head" : "border-footer text-second hover:text-head"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {/* The effect above moves on once the session is stored */}
        {tab === "login" ? <LoginForm /> : <RegisterForm />}
      </div>
    </Container>
  );
};

export default RegiLog;

import { useState, type ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { Button, Checkbox, Input } from "../components/ui";
import { errorMessage } from "../lib/api";
import { canUseDashboard, useAuth } from "../lib/auth";
import { STORE_URL } from "../lib/format";

export function AuthPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12">
      <title>{`${title} | Uomo admin`}</title>
      <div className="w-full max-w-md rounded-card border border-line bg-surface p-6 sm:p-10">
        <p className="mb-8 text-[22px] leading-none font-semibold tracking-[0.04em]">
          UOMO
        </p>
        <h1 className="mb-6 text-2xl">{title}</h1>
        {children}
      </div>
    </main>
  );
}

export default function SignIn() {
  const { user, signIn } = useAuth();
  const location = useLocation();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [keep, setKeep] = useState(true);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  if (canUseDashboard(user)) {
    return <Navigate to={location.state?.from || "/"} replace />;
  }

  return (
    <AuthPage title="Sign in to your store">
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          setIsBusy(true);
          try {
            await signIn(identifier.trim(), password, keep);
          } catch (failure) {
            setError(errorMessage(failure));
            setIsBusy(false);
          }
        }}
      >
        <Input
          label="Email or phone"
          autoComplete="username"
          autoFocus
          required
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Checkbox
          label="Keep me signed in on this computer"
          checked={keep}
          onChange={(event) => setKeep(event.target.checked)}
        />
        {error && (
          <p
            role="alert"
            className="rounded-control bg-bad-soft px-3 py-2 text-bad"
          >
            {error}
          </p>
        )}
        <Button
          type="submit"
          variant="primary"
          className="w-full"
          busy={isBusy}
        >
          Sign in
        </Button>
      </form>
      <div className="mt-6 flex flex-wrap justify-between gap-2 text-ink-2">
        <a
          href={`${STORE_URL}/lost-password`}
          className="underline underline-offset-4"
        >
          Forgot your password?
        </a>
        <Link to="/signup" className="underline underline-offset-4">
          Sell on this store
        </Link>
      </div>
    </AuthPage>
  );
}

import { useState } from "react";
import { Link } from "react-router";
import { Button, ButtonLink, Input, Textarea } from "../components/ui";
import { api, errorMessage } from "../lib/api";
import { useAction } from "../lib/hooks";
import { AuthPage } from "./SignIn";

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  password: "",
  businessName: "",
  businessAddress: "",
  businessDescription: "",
};

export default function SignUp() {
  const [form, setForm] = useState(EMPTY);
  const apply = useAction(() => api.post("/auth/register-merchant", form), {
    quiet: true,
  });
  const bind = (name: keyof typeof EMPTY) => ({
    value: form[name],
    onChange: (event: { target: { value: string } }) =>
      setForm({ ...form, [name]: event.target.value }),
  });

  if (apply.isSuccess) {
    return (
      <AuthPage title="Your application was sent">
        <p className="mb-6 text-ink-2">
          The store will review it. You can sign in with{" "}
          {form.email || form.phone} once it is approved.
        </p>
        <ButtonLink to="/signin">Back to sign in</ButtonLink>
      </AuthPage>
    );
  }
  return (
    <AuthPage title="Sell on this store">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          apply.mutate();
        }}
      >
        <Input
          label="Your name"
          required
          autoComplete="name"
          {...bind("name")}
        />
        <Input
          label="Email"
          type="email"
          required
          autoComplete="email"
          {...bind("email")}
        />
        <Input
          label="Phone"
          type="tel"
          required
          autoComplete="tel"
          {...bind("phone")}
        />
        <Input
          label="Password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          hint="At least 8 characters"
          {...bind("password")}
        />
        <Input
          label="Business name"
          required
          autoComplete="organization"
          {...bind("businessName")}
        />
        <Input
          label="Business address"
          required={false}
          {...bind("businessAddress")}
        />
        <Textarea
          label="What do you sell?"
          required={false}
          {...bind("businessDescription")}
        />
        {apply.isError && (
          <p
            role="alert"
            className="rounded-control bg-bad-soft px-3 py-2 text-bad"
          >
            {errorMessage(apply.error)}
          </p>
        )}
        <Button
          type="submit"
          variant="primary"
          className="w-full"
          busy={apply.isPending}
        >
          Send application
        </Button>
      </form>
      <Link
        to="/signin"
        className="mt-6 inline-block text-ink-2 underline underline-offset-4"
      >
        Already have an account? Sign in
      </Link>
    </AuthPage>
  );
}

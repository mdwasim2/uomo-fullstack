import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button, Card, Input, PageHeader, Textarea } from "../../components/ui";
import { api, tokens } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useAction } from "../../lib/hooks";
import type { User } from "../../lib/types";

type Profile = User & {
  businessDescription?: string;
  businessAddress?: string;
};

export default function ProfilePage() {
  const auth = useAuth();
  const user = auth.user as Profile;
  const client = useQueryClient();
  const file = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    name: user.name,
    email: user.email || "",
    phone: user.phone || "",
    ...(auth.isMerchant && {
      businessName: user.businessName || "",
      businessAddress: user.businessAddress || "",
      businessDescription: user.businessDescription || "",
    }),
  });
  const bind = (name: string) => ({
    value: (form as Record<string, string>)[name],
    onChange: (event: { target: { value: string } }) =>
      setForm({ ...form, [name]: event.target.value }),
  });
  const save = useAction((body: unknown) => api.put("/auth/me", body), {
    done: "Profile saved",
    onDone: () => client.invalidateQueries({ queryKey: ["me"] }),
  });
  return (
    <>
      <PageHeader title="Your profile" />
      <div className="max-w-3xl space-y-5">
        <Card title="Photo">
          <div className="flex items-center gap-4">
            {user.profileImage ? (
              <img
                src={user.profileImage}
                alt=""
                className="size-16 rounded-full object-cover"
              />
            ) : (
              <span className="flex size-16 items-center justify-center rounded-full bg-raised text-xl">
                {user.name.charAt(0)}
              </span>
            )}
            <input
              ref={file}
              type="file"
              hidden
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const image = event.target.files?.[0];
                event.target.value = "";
                if (!image) return;
                const body = new FormData();
                body.append("profileImage", image);
                save.mutate(body);
              }}
            />
            <Button onClick={() => file.current?.click()}>
              {user.profileImage ? "Change photo" : "Add photo"}
            </Button>
          </div>
        </Card>
        <Card title="Details">
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              save.mutate(form);
            }}
          >
            <Input
              label="Name"
              required
              autoComplete="name"
              {...bind("name")}
            />
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              {...bind("email")}
            />
            <Input
              label="Phone"
              type="tel"
              autoComplete="tel"
              {...bind("phone")}
            />
            {auth.isMerchant && (
              <>
                <Input
                  label="Business name"
                  required
                  {...bind("businessName")}
                />
                <Input
                  label="Business address"
                  className="sm:col-span-2"
                  {...bind("businessAddress")}
                />
                <Textarea
                  label="About the business"
                  className="sm:col-span-2"
                  {...bind("businessDescription")}
                />
              </>
            )}
            <div className="sm:col-span-2">
              <Button type="submit" variant="primary" busy={save.isPending}>
                Save
              </Button>
            </div>
          </form>
        </Card>
        <Password />
      </div>
    </>
  );
}

function Password() {
  const empty = { currentPassword: "", newPassword: "" };
  const [form, setForm] = useState(empty);
  const save = useAction(
    () =>
      api.put<{ accessToken?: string; refreshToken?: string }>(
        "/auth/me/password",
        form,
      ),
    {
      done: "Password changed. Other devices were signed out.",
      onDone: (result) => {
        if (result.accessToken && result.refreshToken) {
          tokens.save(result.accessToken, result.refreshToken);
        }
        setForm(empty);
      },
    },
  );
  return (
    <Card title="Password">
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <Input
          label="Current password"
          type="password"
          required
          autoComplete="current-password"
          value={form.currentPassword}
          onChange={(event) =>
            setForm({ ...form, currentPassword: event.target.value })
          }
        />
        <Input
          label="New password"
          type="password"
          required
          minLength={8}
          hint="At least 8 characters"
          autoComplete="new-password"
          value={form.newPassword}
          onChange={(event) =>
            setForm({ ...form, newPassword: event.target.value })
          }
        />
        <div className="sm:col-span-2">
          <Button type="submit" busy={save.isPending}>
            Change password
          </Button>
        </div>
      </form>
    </Card>
  );
}

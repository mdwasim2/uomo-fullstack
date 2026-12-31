import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Dialog, useConfirm } from "../../components/Dialog";
import {
  Button,
  ButtonLink,
  Card,
  Checkbox,
  Input,
  LoadError,
  PageHeader,
  PageSkeleton,
  Select,
  Status,
  Switch,
} from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { ago, plural } from "../../lib/format";
import { useAction, useList } from "../../lib/hooks";

type Role = {
  _id: string;
  name: string;
  description?: string;
  permissions: string[];
  memberCount: number;
};
type Template = Pick<Role, "name" | "permissions"> & { description: string };
type Group = {
  key: string;
  label: string;
  permissions: { key: string; label: string }[];
};
type Member = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  lastLoginAt?: string;
  role: "admin" | "staff";
  staffRole?: { _id: string; name: string };
  isActive?: boolean;
};
const REFRESH = ["/staff"];

export default function Staff() {
  const staff = useList<Member>("/staff");
  const roles = useQuery({
    queryKey: ["/staff/roles"],
    queryFn: () =>
      api.get<{
        items: Role[];
        permissionGroups: Group[];
        templates: Template[];
      }>("/staff/roles"),
  });
  const [member, setMember] = useState<Member | "new" | null>(null);
  const [role, setRole] = useState<Role | "new" | null>(null);
  const { user } = useAuth();
  const error = staff.error || roles.error;
  if (error) return <LoadError message={errorMessage(error)} />;
  if (!staff.data || !roles.data) return <PageSkeleton />;

  return (
    <>
      <PageHeader
        title="Staff and roles"
        description="Everyone who can open this dashboard. Merchants are listed separately."
        actions={
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => setMember("new")}
          >
            Add staff
          </Button>
        }
      />
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        <Card title="Staff" flush>
          <ul>
            {staff.data.items.map((item) => (
              <li
                key={item._id}
                className="flex items-center gap-4 border-t border-line px-5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{item.name}</p>
                  <p className="truncate text-sm text-muted">{item.email}</p>
                  <p className="text-sm text-muted">
                    {item.lastLoginAt
                      ? `Last signed in ${ago(item.lastLoginAt).toLowerCase()}`
                      : "Has not signed in yet"}
                  </p>
                </div>
                {item.isActive === false && (
                  <Status value="blocked">Turned off</Status>
                )}
                <span className="text-ink-2">
                  {item.role === "admin"
                    ? "Super admin"
                    : item.staffRole?.name || "No role"}
                </span>
                {(item.role !== "admin" || user?.role === "admin") && (
                  <Button small onClick={() => setMember(item)}>
                    Edit
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </Card>
        <Card
          title="Roles"
          description="Super admins can do everything, whatever their role here"
          flush
          actions={
            <Button small icon={Plus} onClick={() => setRole("new")}>
              Add role
            </Button>
          }
        >
          <ul>
            {roles.data.items.map((item) => (
              <li
                key={item._id}
                className="flex items-center gap-4 border-t border-line px-5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-muted">{item.description}</p>
                </div>
                <span className="text-sm whitespace-nowrap text-ink-2">
                  {plural(item.memberCount, "person", "people")}
                </span>
                <Button small onClick={() => setRole(item)}>
                  Edit
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      {member && (
        <MemberDrawer
          member={member === "new" ? null : member}
          roles={roles.data.items}
          onClose={() => setMember(null)}
        />
      )}
      {role && (
        <RoleDrawer
          role={role === "new" ? null : role}
          groups={roles.data.permissionGroups}
          templates={roles.data.templates}
          onClose={() => setRole(null)}
        />
      )}
    </>
  );
}

function MemberDrawer({
  member,
  roles,
  onClose,
}: {
  member: Member | null;
  roles: Role[];
  onClose: () => void;
}) {
  const { user, can } = useAuth();
  const confirm = useConfirm();
  const isSelf = member?._id === user?.id;
  const [form, setForm] = useState({
    name: member?.name || "",
    email: member?.email || "",
    phone: member?.phone || "",
    password: "",
    access:
      member?.role === "admin"
        ? "admin"
        : member?.staffRole?._id || roles[0]?._id || "",
    isActive: member?.isActive !== false,
  });
  const save = useAction(
    () => {
      const access =
        form.access === "admin"
          ? { role: "admin" }
          : { role: "staff", staffRole: form.access };
      const password = form.password ? { password: form.password } : {};
      return member
        ? api.put(`/staff/${member._id}`, {
            name: form.name,
            email: form.email,
            phone: form.phone,
            ...password,
            ...(!isSelf && { ...access, isActive: form.isActive }),
          })
        : api.post("/staff", {
            name: form.name,
            email: form.email,
            ...(form.phone && { phone: form.phone }),
            ...password,
            ...access,
          });
    },
    { refresh: REFRESH, done: "Saved", onDone: onClose },
  );
  const remove = useAction(() => api.delete(`/staff/${member!._id}`), {
    refresh: REFRESH,
    done: "Access removed",
    onDone: onClose,
  });
  const sendReset = useAction(
    () => api.post<{ message: string }>(`/staff/${member!._id}/password-reset`),
    { done: ({ message }) => message },
  );
  const signOut = useAction(() => api.post(`/staff/${member!._id}/sign-out`), {
    done: "Signed out everywhere",
  });
  return (
    <Dialog
      drawer
      title={member ? "Edit staff" : "Add staff"}
      onClose={onClose}
      onSubmit={() => save.mutate()}
      footer={
        <>
          {member && !isSelf && (
            <Button
              variant="danger"
              className="mr-auto"
              onClick={async () => {
                if (
                  await confirm({
                    title: `Remove ${member.name}'s access?`,
                    body: "They keep an ordinary customer account.",
                    confirm: "Remove access",
                    danger: true,
                  })
                ) {
                  remove.mutate();
                }
              }}
            >
              Remove access
            </Button>
          )}
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" busy={save.isPending}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input
          label="Name"
          required
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
        />
        <Input
          label="Email"
          type="email"
          required
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
        />
        <Input
          label="Phone"
          type="tel"
          required={false}
          value={form.phone}
          onChange={(event) => setForm({ ...form, phone: event.target.value })}
        />
        <Input
          label={member ? "New password" : "Password"}
          type="password"
          autoComplete="new-password"
          minLength={8}
          required={!member}
          hint={
            member
              ? "Leave empty to keep the current one. A new one signs them out everywhere."
              : "At least 8 characters. Share it with them safely; they can change it in their profile."
          }
          value={form.password}
          onChange={(event) =>
            setForm({ ...form, password: event.target.value })
          }
        />
        <Select
          label="Role"
          disabled={isSelf}
          hint={
            isSelf ? "Someone else has to change your own access" : undefined
          }
          value={form.access}
          onChange={(event) => setForm({ ...form, access: event.target.value })}
          options={[
            ...roles.map((role) => ({ value: role._id, label: role.name })),
            ...(user?.role === "admin"
              ? [{ value: "admin", label: "Super admin, full access" }]
              : []),
          ]}
        />
        {member && !isSelf && (
          <Switch
            label="Can sign in"
            checked={form.isActive}
            onChange={(isActive) => setForm({ ...form, isActive })}
          />
        )}
        {member && !isSelf && (
          <div>
            <p className="mb-2 text-sm font-medium">Security</p>
            <div className="flex flex-wrap gap-2">
              <Button
                small
                busy={sendReset.isPending}
                onClick={() => sendReset.mutate()}
              >
                Email a reset link
              </Button>
              <Button
                small
                busy={signOut.isPending}
                onClick={() => signOut.mutate()}
              >
                Sign out everywhere
              </Button>
              {can("activity.view") && (
                <ButtonLink small to={`/activity?user=${member._id}`}>
                  See activity
                </ButtonLink>
              )}
            </div>
            <p className="mt-1 text-sm text-muted">
              With the link they choose a password nobody else knows. Signing
              out takes up to 15 minutes to reach every device.
            </p>
          </div>
        )}
      </div>
    </Dialog>
  );
}

function RoleDrawer({
  role,
  groups,
  templates,
  onClose,
}: {
  role: Role | null;
  groups: Group[];
  templates: Template[];
  onClose: () => void;
}) {
  const { can } = useAuth();
  const confirm = useConfirm();
  const [form, setForm] = useState({
    name: role?.name || "",
    description: role?.description || "",
    permissions: role?.permissions || [],
  });
  const save = useAction(
    () =>
      role
        ? api.put(`/staff/roles/${role._id}`, form)
        : api.post("/staff/roles", form),
    { refresh: REFRESH, done: "Role saved", onDone: onClose },
  );
  const remove = useAction(() => api.delete(`/staff/roles/${role!._id}`), {
    refresh: REFRESH,
    done: "Role deleted",
    onDone: onClose,
  });
  return (
    <Dialog
      drawer
      title={role ? "Edit role" : "Add role"}
      onClose={onClose}
      onSubmit={() => save.mutate()}
      footer={
        <>
          {role && (
            <Button
              variant="danger"
              className="mr-auto"
              onClick={async () => {
                if (
                  await confirm({
                    title: `Delete the ${role.name} role?`,
                    confirm: "Delete",
                    danger: true,
                  })
                ) {
                  remove.mutate();
                }
              }}
            >
              Delete
            </Button>
          )}
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" busy={save.isPending}>
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {!role && (
          <Select
            label="Start from"
            defaultValue=""
            onChange={(event) => {
              const template = templates.find(
                (item) => item.name === event.target.value,
              );
              if (template) {
                setForm({
                  ...template,
                  permissions: template.permissions.filter(can),
                });
              }
            }}
            options={[
              { value: "", label: "An empty role" },
              ...templates.map(({ name }) => ({ value: name, label: name })),
            ]}
          />
        )}
        <Input
          label="Name"
          required
          maxLength={60}
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
        />
        <Input
          label="Description"
          maxLength={200}
          value={form.description}
          onChange={(event) =>
            setForm({ ...form, description: event.target.value })
          }
        />
        {groups.map((group) => (
          <fieldset key={group.key}>
            <legend className="mb-1 font-medium">{group.label}</legend>
            {group.permissions.map((permission) => (
              <Checkbox
                key={permission.key}
                className="flex w-full py-0.5"
                label={permission.label}
                // The API refuses to give access you do not have
                disabled={!can(permission.key)}
                checked={form.permissions.includes(permission.key)}
                onChange={(event) =>
                  setForm({
                    ...form,
                    permissions: event.target.checked
                      ? [...form.permissions, permission.key]
                      : form.permissions.filter(
                          (key) => key !== permission.key,
                        ),
                  })
                }
              />
            ))}
          </fieldset>
        ))}
      </div>
    </Dialog>
  );
}

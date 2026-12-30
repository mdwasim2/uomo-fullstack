import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { usersApi, authApi } from "../../utils/apiClient";
import { getAuthUser } from "../../utils/auth";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

type User = {
  _id: string;
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  isActive?: boolean;
  merchantStatus?: string;
  businessName?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [userRole, setUserRole] = useState<string>("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = async () => {
    try {
      setError("");
      const result = await usersApi.getAll({ limit: 500 });
      setUsers(result.items || []);
    } catch (err: any) {
      setError(err?.message || "Could not load users");
    }
  };

  useEffect(() => {
    const fetchAuthUser = async () => {
      try {
        const current = await getAuthUser();
        setUserRole(current?.role || "");
      } catch (err) {
        setUserRole("");
      }
    };

    fetchAuthUser();
  }, []);

  useEffect(() => {
    if (userRole === "admin") {
      loadUsers();
    }
  }, [userRole]);

  const handleToggleUserStatus = async (user: User) => {
    if (!user._id) return;

    const nextStatus = !user.isActive;
    try {
      setError("");
      await usersApi.toggleActive(user._id, nextStatus);
      setMessage(
        `User ${user.name || "user"} ${nextStatus ? "activated" : "deactivated"} successfully`,
      );
      loadUsers();
    } catch (err: any) {
      setError(err?.message || "Unable to change user status");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      setError("");
      await authApi.deleteUser(userId);
      setMessage("User deleted successfully");
      setUsers((prev) => prev.filter((u) => u._id !== userId));
    } catch (err: any) {
      setError(err?.message || "Failed to delete user");
    }
  };

  if (userRole !== "admin") {
    return (
      <div>
        <PageMeta
          title="User Management | Uomo Dashboard"
          description="Admin-only user management"
        />
        <PageBreadcrumb pageTitle="User Management" />
        <div className="p-4 bg-yellow-100 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-800">
            Access denied. User management is only available to admin users.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageMeta
        title="User Management | Uomo Dashboard"
        description="View and manage all user accounts"
      />
      <PageBreadcrumb pageTitle="User Management" />

      {message && (
        <div className="rounded-md bg-green-100 text-green-800 p-3 mb-4">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-md bg-red-100 text-red-800 p-3 mb-4">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white p-4">
        <Table>
          <TableHeader className="border-b border-gray-100 text-left">
            <TableRow>
              <TableCell isHeader className="px-4 py-2">
                Name
              </TableCell>
              <TableCell isHeader className="px-4 py-2">
                Email
              </TableCell>
              <TableCell isHeader className="px-4 py-2">
                Phone
              </TableCell>
              <TableCell isHeader className="px-4 py-2">
                Role
              </TableCell>
              <TableCell isHeader className="px-4 py-2">
                Account Status
              </TableCell>
              <TableCell isHeader className="px-4 py-2">
                Merchant Status
              </TableCell>
              <TableCell isHeader className="px-4 py-2">
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100">
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="px-4 py-4 text-gray-500">
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user._id || user.id || Math.random()}>
                  <TableCell className="px-4 py-2">
                    {user.name || "-"}
                  </TableCell>
                  <TableCell className="px-4 py-2">
                    {user.email || "-"}
                  </TableCell>
                  <TableCell className="px-4 py-2">
                    {user.phone || "-"}
                  </TableCell>
                  <TableCell className="px-4 py-2">
                    {user.role || "user"}
                  </TableCell>
                  <TableCell className="px-4 py-2">
                    {user.isActive === false ? "Inactive" : "Active"}
                  </TableCell>
                  <TableCell className="px-4 py-2">
                    {user.merchantStatus || "-"}
                  </TableCell>
                  <TableCell className="px-4 py-2">
                    <button
                      onClick={() => handleToggleUserStatus(user)}
                      className={`mr-2 rounded px-2 py-1 text-xs text-white ${
                        user.isActive === false
                          ? "bg-emerald-600 hover:bg-emerald-700"
                          : "bg-amber-600 hover:bg-amber-700"
                      }`}
                    >
                      {user.isActive === false ? "Set Active" : "Set Inactive"}
                    </button>
                    <button
                      onClick={() => user._id && handleDeleteUser(user._id)}
                      className="rounded px-2 py-1 text-xs text-white bg-red-600 hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

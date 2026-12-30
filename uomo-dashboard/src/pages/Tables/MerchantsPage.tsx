import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { merchantsApi } from "../../utils/apiClient";
import { getAuthUser } from "../../utils/auth";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

type Merchant = {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  role?: string;
  merchantStatus: string;
  businessName?: string;
  businessDescription?: string;
  businessAddress?: string;
};

const statusTabs: Array<{ key: string; label: string }> = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
];

export default function MerchantsPage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [status, setStatus] = useState<
    "pending" | "approved" | "rejected" | "all"
  >("pending");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [userRole, setUserRole] = useState<string>("");

  const refreshMerchants = async (successMessage: string) => {
    setMessage(successMessage);
    await loadMerchants();
  };

  const loadMerchants = async () => {
    try {
      setError("");
      const params = status === "all" ? {} : { status };
      const result = await merchantsApi.getAll(params);
      setMerchants(result?.items ?? []);
    } catch (err: any) {
      setError(err?.message || "Unable to load merchants");
    }
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await getAuthUser();
        setUserRole(user?.role ?? "");
      } catch {
        setUserRole("");
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    if (userRole === "admin") {
      loadMerchants();
    }
  }, [userRole, status]);

  const approveMerchant = async (id: string) => {
    try {
      setError("");
      await merchantsApi.approve(id);
      await refreshMerchants("Merchant approved successfully");
    } catch (err: any) {
      setError(err?.message || "Failed to approve merchant");
    }
  };

  const rejectMerchant = async (id: string) => {
    try {
      setError("");
      await merchantsApi.reject(id);
      await refreshMerchants("Merchant rejected successfully");
    } catch (err: any) {
      setError(err?.message || "Failed to reject merchant");
    }
  };

  if (userRole !== "admin") {
    return (
      <div>
        <PageMeta
          title="Merchants | Uomo Dashboard"
          description="Merchant management (admin only)"
        />
        <PageBreadcrumb pageTitle="Merchant Management" />
        <div className="p-4 bg-yellow-100 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-800">
            Access denied. Merchant management is only available to admin users.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageMeta
        title="Merchant Management | Uomo Dashboard"
        description="Merchant approval and review"
      />
      <PageBreadcrumb pageTitle="Merchant Management" />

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

      <div className="mb-4">
        {statusTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatus(tab.key as any)}
            className={`mr-2 mb-2 rounded-lg px-3 py-1 text-sm font-medium ${
              status === tab.key
                ? "bg-brand-600 text-white"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white p-4">
        <Table>
          <TableHeader className="border-b border-gray-100 text-left">
            <TableRow>
              <TableCell isHeader className="px-4 py-2">
                Merchant
              </TableCell>
              <TableCell isHeader className="px-4 py-2">
                Email / Phone
              </TableCell>
              <TableCell isHeader className="px-4 py-2">
                Business
              </TableCell>
              <TableCell isHeader className="px-4 py-2">
                Status
              </TableCell>
              <TableCell isHeader className="px-4 py-2">
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100">
            {merchants.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="px-4 py-4 text-gray-500">
                  No merchants found
                </TableCell>
              </TableRow>
            ) : (
              merchants.map((merchant) => (
                <TableRow key={merchant._id}>
                  <TableCell className="px-4 py-2">{merchant.name}</TableCell>
                  <TableCell className="px-4 py-2">
                    {merchant.email || merchant.phone || "-"}
                  </TableCell>
                  <TableCell className="px-4 py-2">
                    {merchant.businessName || "-"}
                  </TableCell>
                  <TableCell className="px-4 py-2">
                    {merchant.merchantStatus}
                  </TableCell>
                  <TableCell className="px-4 py-2">
                    {merchant.merchantStatus !== "approved" && (
                      <button
                        onClick={() => approveMerchant(merchant._id)}
                        className="mr-2 rounded px-2 py-1 text-xs text-green-700 ring-1 ring-green-200 hover:bg-green-50"
                      >
                        Approve
                      </button>
                    )}
                    {merchant.merchantStatus !== "rejected" ? (
                      <button
                        onClick={() => rejectMerchant(merchant._id)}
                        className="rounded px-2 py-1 text-xs text-red-700 ring-1 ring-red-200 hover:bg-red-50"
                      >
                        Reject
                      </button>
                    ) : (
                      <>-</>
                    )}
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

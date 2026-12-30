import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { brandsApi } from "../../utils/apiClient";
import { getAuthUser } from "../../utils/auth";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

type Brand = {
  _id: string;
  name: string;
  status: "pending" | "approved" | "rejected";
  isActive?: boolean;
  merchant: { _id: string; name?: string } | string;
};

const initialMessage = "";

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandName, setBrandName] = useState("");
  const [mode, setMode] = useState<"approved" | "pending">("approved");
  const [userRole, setUserRole] = useState<string>("");
  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState(initialMessage);

  const loadBrands = async () => {
    try {
      setError(initialMessage);

      if (userRole === "merchant") {
        const result = await brandsApi.getMerchantBrands();
        setBrands(result?.items ?? []);
        return;
      }

      const params =
        mode === "pending" ? { status: "pending" } : { status: "approved" };
      const result = await brandsApi.getAll(params);
      setBrands(result?.items ?? []);
    } catch (err: any) {
      setError(err?.message || "Failed to load brands");
    }
  };

  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const authUser = await getAuthUser();
        setUserRole(authUser?.role ?? "");
      } catch {
        setUserRole("");
      }
    };

    fetchUserRole();
  }, []);

  useEffect(() => {
    if (userRole) {
      loadBrands();
    }
  }, [userRole, mode]);

  const createBrand = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!brandName.trim()) {
      setError("Brand name is required");
      return;
    }

    try {
      setError(initialMessage);
      await brandsApi.create({ name: brandName.trim() });
      setMessage(`Brand ${brandName.trim()} created successfully`);
      setBrandName("");
      loadBrands();
    } catch (err: any) {
      setError(err?.message || "Failed to create brand");
    }
  };

  const approve = async (id: string) => {
    try {
      await brandsApi.approve(id);
      setMessage("Brand approved");
      loadBrands();
    } catch (err: any) {
      setError(err?.message || "Approve failed");
    }
  };

  const reject = async (id: string) => {
    try {
      await brandsApi.reject(id);
      setMessage("Brand rejected");
      loadBrands();
    } catch (err: any) {
      setError(err?.message || "Reject failed");
    }
  };

  const toggleBrandActive = async (brand: Brand) => {
    try {
      const nextState = !brand.isActive;
      await brandsApi.toggleActive(brand._id, nextState);
      setMessage(`Brand ${nextState ? "activated" : "deactivated"}`);
      loadBrands();
    } catch (err: any) {
      setError(err?.message || "Active status update failed");
    }
  };

  return (
    <div>
      <PageMeta
        title="Brand Management | Uomo Dashboard"
        description="Merchant brand creation and admin approval"
      />
      <PageBreadcrumb pageTitle="Brand Management" />

      <div className="space-y-4">
        {message && (
          <div className="rounded-md bg-green-100 text-green-800 p-3">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-red-100 text-red-800 p-3">{error}</div>
        )}

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="mb-4 text-lg font-semibold">Create Brand</h3>
          <form onSubmit={createBrand} className="flex gap-2">
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Brand name"
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
            <button
              type="submit"
              className="rounded-lg bg-brand-600 px-4 py-2 text-white"
            >
              Submit
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold">Brand List</h3>
            {userRole === "admin" ? (
              <div className="space-x-2">
                <button
                  onClick={() => setMode("approved")}
                  className={`rounded px-3 py-1 text-sm ${mode === "approved" ? "bg-brand-600 text-white" : "border"}`}
                >
                  Approved
                </button>
                <button
                  onClick={() => setMode("pending")}
                  className={`rounded px-3 py-1 text-sm ${mode === "pending" ? "bg-brand-600 text-white" : "border"}`}
                >
                  Pending
                </button>
              </div>
            ) : (
              <span className="text-sm text-gray-600">
                Showing your brands only
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 text-left">
                <TableRow>
                  <TableCell isHeader className="px-4 py-2">
                    Name
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Status
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Active
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Merchant
                  </TableCell>
                  {(userRole === "admin" || mode === "pending") && (
                    <TableCell isHeader className="px-4 py-2">
                      Actions
                    </TableCell>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100">
                {brands.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={
                        userRole === "admin" || mode === "pending" ? 5 : 4
                      }
                      className="px-4 py-4 text-gray-500"
                    >
                      No brands found
                    </TableCell>
                  </TableRow>
                ) : (
                  brands.map((brand) => (
                    <TableRow key={brand._id}>
                      <TableCell className="px-4 py-2">{brand.name}</TableCell>
                      <TableCell className="px-4 py-2">
                        {brand.status}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {brand.isActive ? "Active" : "Inactive"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {typeof brand.merchant === "string"
                          ? brand.merchant
                          : brand.merchant?.name || "-"}
                      </TableCell>
                      {(userRole === "admin" || mode === "pending") && (
                        <TableCell className="px-4 py-2">
                          {mode === "pending" ? (
                            <>
                              <button
                                onClick={() => approve(brand._id)}
                                className="mr-2 rounded px-2 py-1 text-xs text-green-700 ring-1 ring-green-200 hover:bg-green-50"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => reject(brand._id)}
                                className="rounded px-2 py-1 text-xs text-red-700 ring-1 ring-red-200 hover:bg-red-50"
                              >
                                Reject
                              </button>
                            </>
                          ) : userRole === "admin" &&
                            brand.status === "approved" ? (
                            <button
                              onClick={() => toggleBrandActive(brand)}
                              className={`rounded px-2 py-1 text-xs text-white ${
                                brand.isActive
                                  ? "bg-amber-600 hover:bg-amber-700"
                                  : "bg-emerald-600 hover:bg-emerald-700"
                              }`}
                            >
                              {brand.isActive ? "Set Inactive" : "Set Active"}
                            </button>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}

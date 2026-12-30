import { useEffect, useMemo, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { getAuthUser } from "../../utils/auth";
import { branchesApi, brandsApi, merchantsApi } from "../../utils/apiClient";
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
  businessName?: string;
  merchantStatus?: string;
  isActive?: boolean;
};

type Brand = {
  _id: string;
  name: string;
  merchant?: string;
  status?: string;
  isActive?: boolean;
};

type OwnerOption = {
  value: string;
  label: string;
  merchantId: string;
};

type Branch = {
  _id: string;
  name: string;
  address: string;
  city?: string;
  country?: string;
  phone?: string;
  email?: string;
  workingHours?: string;
  mapEmbedUrl?: string;
  mapLink?: string;
  coordinates?: {
    lat?: number;
    lng?: number;
  } | null;
  merchant?:
    | {
        _id?: string;
        name?: string;
        businessName?: string;
      }
    | string;
  isActive?: boolean;
  isFeatured?: boolean;
  createdAt?: string;
};

type BranchFormState = {
  merchant: string;
  name: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  email: string;
  workingHours: string;
  mapEmbedUrl: string;
  mapLink: string;
  lat: string;
  lng: string;
  isActive: boolean;
  isFeatured: boolean;
};

const emptyMessage = "";

const createInitialForm = (merchantId = ""): BranchFormState => ({
  merchant: merchantId,
  name: "",
  address: "",
  city: "",
  country: "",
  phone: "",
  email: "",
  workingHours: "",
  mapEmbedUrl: "",
  mapLink: "",
  lat: "",
  lng: "",
  isActive: true,
  isFeatured: false,
});

const resolveMerchantId = (branch: Branch) => {
  if (!branch.merchant) return "";
  if (typeof branch.merchant === "string") return branch.merchant;
  return branch.merchant._id || "";
};

const getMerchantOptionValue = (merchantId: string) => `merchant:${merchantId}`;

const getBrandOptionValue = (brandId: string) => `brand:${brandId}`;

const resolvePayloadMerchantId = (selectionValue: string, brands: Brand[]) => {
  if (!selectionValue) return "";

  if (selectionValue.startsWith("merchant:")) {
    return selectionValue.replace("merchant:", "");
  }

  if (selectionValue.startsWith("brand:")) {
    const brandId = selectionValue.replace("brand:", "");
    const selectedBrand = brands.find((brand) => brand._id === brandId);
    return typeof selectedBrand?.merchant === "string"
      ? selectedBrand.merchant
      : "";
  }

  return selectionValue;
};

const branchToForm = (branch: Branch): BranchFormState => ({
  merchant: resolveMerchantId(branch),
  name: branch.name || "",
  address: branch.address || "",
  city: branch.city || "",
  country: branch.country || "",
  phone: branch.phone || "",
  email: branch.email || "",
  workingHours: branch.workingHours || "",
  mapEmbedUrl: branch.mapEmbedUrl || "",
  mapLink: branch.mapLink || "",
  lat:
    typeof branch.coordinates?.lat === "number"
      ? String(branch.coordinates.lat)
      : "",
  lng:
    typeof branch.coordinates?.lng === "number"
      ? String(branch.coordinates.lng)
      : "",
  isActive: Boolean(branch.isActive),
  isFeatured: Boolean(branch.isFeatured),
});

const buildPayload = (form: BranchFormState, brands: Brand[]) => {
  const merchantId = resolvePayloadMerchantId(form.merchant, brands);
  const payload: Record<string, unknown> = {
    merchant: merchantId,
    name: form.name.trim(),
    address: form.address.trim(),
    city: form.city.trim(),
    country: form.country.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    workingHours: form.workingHours.trim(),
    mapEmbedUrl: form.mapEmbedUrl.trim(),
    mapLink: form.mapLink.trim(),
    isActive: form.isActive,
    isFeatured: form.isFeatured,
  };

  const lat = form.lat.trim();
  const lng = form.lng.trim();

  if (lat || lng) {
    payload.coordinates = {
      lat: lat ? Number(lat) : undefined,
      lng: lng ? Number(lng) : undefined,
    };
  }

  return payload;
};

export default function StoreLocationsPage() {
  const [userRole, setUserRole] = useState("");
  const [branches, setBranches] = useState<Branch[]>([]);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [form, setForm] = useState<BranchFormState>(createInitialForm());
  const [editingBranchId, setEditingBranchId] = useState("");
  const [editForm, setEditForm] =
    useState<BranchFormState>(createInitialForm());
  const [message, setMessage] = useState(emptyMessage);
  const [error, setError] = useState(emptyMessage);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const approvedMerchants = useMemo(
    () =>
      merchants.filter(
        (merchant) =>
          merchant.isActive !== false && merchant.merchantStatus === "approved",
      ),
    [merchants],
  );

  const ownerOptions = useMemo<OwnerOption[]>(() => {
    const brandOptions = brands
      .filter(
        (brand) =>
          brand.isActive !== false &&
          brand.status === "approved" &&
          typeof brand.merchant === "string" &&
          brand.merchant,
      )
      .map((brand) => ({
        value: getBrandOptionValue(brand._id),
        label: `${brand.name} Brand`,
        merchantId: brand.merchant as string,
      }));

    const merchantOptions = approvedMerchants.map((merchant) => ({
      value: getMerchantOptionValue(merchant._id),
      label:
        merchant.businessName || merchant.name || merchant.email || "Merchant",
      merchantId: merchant._id,
    }));

    return [...brandOptions, ...merchantOptions];
  }, [approvedMerchants, brands]);

  const resolveSelectionValue = (merchantId: string) => {
    if (!merchantId) return "";

    const directMerchantOption = ownerOptions.find(
      (option) => option.value === getMerchantOptionValue(merchantId),
    );

    if (directMerchantOption) {
      return directMerchantOption.value;
    }

    const brandOption = ownerOptions.find(
      (option) => option.merchantId === merchantId,
    );

    return brandOption?.value || getMerchantOptionValue(merchantId);
  };

  const resetCreateForm = (preferredMerchantId = "") => {
    setForm(createInitialForm(preferredMerchantId));
  };

  const resetEditForm = (preferredMerchantId = "") => {
    setEditingBranchId("");
    setEditForm(createInitialForm(preferredMerchantId));
  };

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(emptyMessage);

      const [branchesResult, merchantsResult, brandsResult] =
        await Promise.allSettled([
          branchesApi.getAll({
            limit: 200,
            page: 1,
            sort: "-createdAt",
          }) as Promise<{
            items?: Branch[];
          }>,
          merchantsApi.getAll({
            status: "approved",
            limit: 500,
            page: 1,
            sort: "name",
          }) as Promise<{
            items?: Merchant[];
          }>,
          brandsApi.getAll({
            status: "approved",
            isActive: true,
            limit: 500,
            page: 1,
            sort: "name",
          }) as Promise<{
            items?: Brand[];
          }>,
        ]);

      const nextBranches =
        branchesResult.status === "fulfilled" &&
        Array.isArray(branchesResult.value?.items)
          ? branchesResult.value.items
          : [];

      const nextMerchants =
        merchantsResult.status === "fulfilled" &&
        Array.isArray(merchantsResult.value?.items)
          ? merchantsResult.value.items
          : [];
      const nextBrands =
        brandsResult.status === "fulfilled" &&
        Array.isArray(brandsResult.value?.items)
          ? brandsResult.value.items
          : [];
      const nextApprovedMerchants = nextMerchants.filter(
        (merchant) =>
          merchant.isActive !== false && merchant.merchantStatus === "approved",
      );
      const nextBrandMerchantId = nextBrands.find(
        (brand) =>
          brand.isActive !== false &&
          brand.status === "approved" &&
          typeof brand.merchant === "string" &&
          brand.merchant,
      )?.merchant;

      setBranches(nextBranches);
      setMerchants(nextMerchants);
      setBrands(nextBrands);

      if (merchantsResult.status === "rejected") {
        setError(
          merchantsResult.reason?.message ||
            "Failed to load approved merchants",
        );
      } else if (brandsResult.status === "rejected") {
        setError(
          brandsResult.reason?.message || "Failed to load approved brands",
        );
      } else if (branchesResult.status === "rejected") {
        setError(
          branchesResult.reason?.message ||
            "Failed to load store locations list",
        );
      }

      setForm((current) => {
        if (
          current.merchant ||
          (!nextApprovedMerchants[0]?._id && !nextBrandMerchantId)
        ) {
          return current;
        }

        return {
          ...current,
          merchant: nextApprovedMerchants[0]?._id
            ? getMerchantOptionValue(nextApprovedMerchants[0]._id)
            : nextBrands[0]?._id
              ? getBrandOptionValue(nextBrands[0]._id)
              : nextBrandMerchantId
                ? getMerchantOptionValue(nextBrandMerchantId)
                : "",
        };
      });
    } catch (loadError: any) {
      setError(loadError?.message || "Failed to load store locations");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const fetchAuthUser = async () => {
      try {
        const current = await getAuthUser();
        setUserRole(current?.role || "");
      } catch {
        setUserRole("");
      }
    };

    fetchAuthUser();
  }, []);

  useEffect(() => {
    if (userRole === "admin") {
      loadData();
    }
  }, [userRole]);

  useEffect(() => {
    if (!form.merchant && ownerOptions[0]?.value) {
      setForm((current) => ({
        ...current,
        merchant: ownerOptions[0]?.value || "",
      }));
    }
  }, [ownerOptions, form.merchant]);

  const handleFormChange = (
    field: keyof BranchFormState,
    value: string | boolean,
    mode: "create" | "edit" = "create",
  ) => {
    if (mode === "edit") {
      setEditForm((current) => ({ ...current, [field]: value }));
      return;
    }

    setForm((current) => ({ ...current, [field]: value }));
  };

  const validateForm = (currentForm: BranchFormState) => {
    if (!resolvePayloadMerchantId(currentForm.merchant, brands)) {
      return "Please select a brand or merchant";
    }
    if (!currentForm.name.trim()) {
      return "Store name is required";
    }
    if (!currentForm.address.trim()) {
      return "Address is required";
    }
    if (currentForm.lat.trim() && Number.isNaN(Number(currentForm.lat))) {
      return "Latitude must be a valid number";
    }
    if (currentForm.lng.trim() && Number.isNaN(Number(currentForm.lng))) {
      return "Longitude must be a valid number";
    }

    return "";
  };

  const createBranch = async (event: React.FormEvent) => {
    event.preventDefault();

    const validationError = validateForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setIsSaving(true);
      setError(emptyMessage);
      setMessage(emptyMessage);

      await branchesApi.createAdmin(buildPayload(form, brands));
      setMessage("Store location created successfully");
      resetCreateForm(form.merchant);
      await loadData();
    } catch (saveError: any) {
      setError(saveError?.message || "Failed to create store location");
    } finally {
      setIsSaving(false);
    }
  };

  const startEditBranch = (branch: Branch) => {
    setError(emptyMessage);
    setMessage(emptyMessage);
    setEditingBranchId(branch._id);
    setEditForm({
      ...branchToForm(branch),
      merchant: resolveSelectionValue(resolveMerchantId(branch)),
    });
  };

  const updateBranch = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!editingBranchId) {
      setError("Please select a store location to edit");
      return;
    }

    const validationError = validateForm(editForm);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setIsSaving(true);
      setError(emptyMessage);
      setMessage(emptyMessage);

      await branchesApi.updateAdmin(
        editingBranchId,
        buildPayload(editForm, brands),
      );
      setMessage("Store location updated successfully");
      resetEditForm(editForm.merchant || ownerOptions[0]?.value || "");
      await loadData();
    } catch (saveError: any) {
      setError(saveError?.message || "Failed to update store location");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteBranch = async (id: string) => {
    if (!window.confirm("Delete this store location?")) return;

    try {
      setError(emptyMessage);
      setMessage(emptyMessage);
      await branchesApi.deleteAdmin(id);
      setMessage("Store location deleted successfully");
      if (editingBranchId === id) {
        resetEditForm(ownerOptions[0]?.value || "");
      }
      await loadData();
    } catch (deleteError: any) {
      setError(deleteError?.message || "Failed to delete store location");
    }
  };

  const renderForm = (
    currentForm: BranchFormState,
    mode: "create" | "edit",
    onSubmit: (event: React.FormEvent) => Promise<void>,
    submitLabel: string,
  ) => (
    <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Brand / Merchant
        </label>
        <select
          value={currentForm.merchant}
          onChange={(event) =>
            handleFormChange("merchant", event.target.value, mode)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        >
          <option value="">Select brand or merchant</option>
          {ownerOptions.map((ownerOption) => (
            <option key={ownerOption.value} value={ownerOption.value}>
              {ownerOption.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Store Name
        </label>
        <input
          type="text"
          value={currentForm.name}
          onChange={(event) =>
            handleFormChange("name", event.target.value, mode)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
          placeholder="e.g. Gulshan Flagship"
        />
      </div>

      <div className="md:col-span-2">
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Address
        </label>
        <input
          type="text"
          value={currentForm.address}
          onChange={(event) =>
            handleFormChange("address", event.target.value, mode)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
          placeholder="House, road, area"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          City
        </label>
        <input
          type="text"
          value={currentForm.city}
          onChange={(event) =>
            handleFormChange("city", event.target.value, mode)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Country
        </label>
        <input
          type="text"
          value={currentForm.country}
          onChange={(event) =>
            handleFormChange("country", event.target.value, mode)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Phone
        </label>
        <input
          type="text"
          value={currentForm.phone}
          onChange={(event) =>
            handleFormChange("phone", event.target.value, mode)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Email
        </label>
        <input
          type="email"
          value={currentForm.email}
          onChange={(event) =>
            handleFormChange("email", event.target.value, mode)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Working Hours
        </label>
        <input
          type="text"
          value={currentForm.workingHours}
          onChange={(event) =>
            handleFormChange("workingHours", event.target.value, mode)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
          placeholder="Sat-Thu, 10AM-8PM"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Map Embed URL
        </label>
        <input
          type="url"
          value={currentForm.mapEmbedUrl}
          onChange={(event) =>
            handleFormChange("mapEmbedUrl", event.target.value, mode)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Map Link
        </label>
        <input
          type="url"
          value={currentForm.mapLink}
          onChange={(event) =>
            handleFormChange("mapLink", event.target.value, mode)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Latitude
        </label>
        <input
          type="text"
          value={currentForm.lat}
          onChange={(event) =>
            handleFormChange("lat", event.target.value, mode)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Longitude
        </label>
        <input
          type="text"
          value={currentForm.lng}
          onChange={(event) =>
            handleFormChange("lng", event.target.value, mode)
          }
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </div>

      <div className="flex items-center gap-3 pt-6">
        <input
          type="checkbox"
          id={`${mode}-is-active`}
          checked={currentForm.isActive}
          onChange={(event) =>
            handleFormChange("isActive", event.target.checked, mode)
          }
          className="h-4 w-4"
        />
        <label htmlFor={`${mode}-is-active`} className="text-sm text-gray-700">
          Active location
        </label>
      </div>

      <div className="flex items-center gap-3 pt-6">
        <input
          type="checkbox"
          id={`${mode}-is-featured`}
          checked={currentForm.isFeatured}
          onChange={(event) =>
            handleFormChange("isFeatured", event.target.checked, mode)
          }
          className="h-4 w-4"
        />
        <label
          htmlFor={`${mode}-is-featured`}
          className="text-sm text-gray-700"
        >
          Featured in store locator
        </label>
      </div>

      <div className="md:col-span-2 flex gap-3">
        <button
          type="submit"
          disabled={isSaving || ownerOptions.length === 0}
          className="rounded-lg bg-brand-600 px-4 py-2 text-white disabled:opacity-60"
        >
          {isSaving ? "Saving..." : submitLabel}
        </button>
        {mode === "edit" && (
          <button
            type="button"
            onClick={() => resetEditForm(ownerOptions[0]?.value || "")}
            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );

  if (userRole !== "admin") {
    return (
      <div>
        <PageMeta
          title="Store Locations | Uomo Dashboard"
          description="Admin-only store location management"
        />
        <PageBreadcrumb pageTitle="Store Locations" />
        <div className="rounded-lg border border-yellow-200 bg-yellow-100 p-4">
          <p className="text-sm text-yellow-800">
            Access denied. Store location management is only available to admin
            users.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageMeta
        title="Store Locations | Uomo Dashboard"
        description="Create, update and delete store locations"
      />
      <PageBreadcrumb pageTitle="Store Locations" />

      <div className="space-y-4">
        {message && (
          <div className="rounded-md bg-green-100 p-3 text-green-800">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-red-100 p-3 text-red-800">{error}</div>
        )}
        {ownerOptions.length === 0 && !isLoading && (
          <div className="rounded-md bg-yellow-100 p-3 text-yellow-800">
            No approved merchant owner was found. Approve a merchant or an
            active approved brand linked to a merchant before creating a store
            location.
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-6">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="mb-4 text-lg font-semibold">Create Store Location</h3>
          {renderForm(form, "create", createBranch, "Add Store Location")}
        </div>

        {editingBranchId && (
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="mb-4 text-lg font-semibold">
              Update Store Location
            </h3>
            {renderForm(
              editForm,
              "edit",
              updateBranch,
              "Update Store Location",
            )}
          </div>
        )}

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="mb-4 text-lg font-semibold">Store Location List</h3>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 text-left">
                <TableRow>
                  <TableCell isHeader className="px-4 py-2">
                    Store
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Merchant
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Contact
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
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="px-4 py-4 text-gray-500">
                      Loading store locations...
                    </TableCell>
                  </TableRow>
                ) : branches.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="px-4 py-4 text-gray-500">
                      No store locations found
                    </TableCell>
                  </TableRow>
                ) : (
                  branches.map((branch) => (
                    <TableRow key={branch._id}>
                      <TableCell className="px-4 py-3">
                        <div className="font-medium text-gray-800">
                          {branch.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {branch.address}
                        </div>
                        <div className="text-xs text-gray-400">
                          {[branch.city, branch.country]
                            .filter(Boolean)
                            .join(", ") || "-"}
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-sm text-gray-600">
                        {typeof branch.merchant === "string"
                          ? branch.merchant
                          : branch.merchant?.businessName ||
                            branch.merchant?.name ||
                            "-"}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-sm text-gray-600">
                        <div>{branch.phone || "-"}</div>
                        <div>{branch.email || "-"}</div>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-sm text-gray-600">
                        <div>{branch.isActive ? "Active" : "Inactive"}</div>
                        <div>{branch.isFeatured ? "Featured" : "Standard"}</div>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEditBranch(branch)}
                            className="rounded px-2 py-1 text-xs text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteBranch(branch._id)}
                            className="rounded px-2 py-1 text-xs text-red-700 ring-1 ring-red-200 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </TableCell>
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

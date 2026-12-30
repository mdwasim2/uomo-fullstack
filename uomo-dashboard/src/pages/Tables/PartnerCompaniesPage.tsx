import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { partnerCompaniesApi } from "../../utils/apiClient";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

type PartnerCompany = {
  _id: string;
  name: string;
  website?: string;
  logoUrl: string;
  displayOrder?: number;
  isActive?: boolean;
  createdAt?: string;
};

const initialMessage = "";

export default function PartnerCompaniesPage() {
  const [companies, setCompanies] = useState<PartnerCompany[]>([]);
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");

  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState(initialMessage);
  const [isLoading, setIsLoading] = useState(false);

  const loadCompanies = async () => {
    setIsLoading(true);
    try {
      setError(initialMessage);
      const result = await partnerCompaniesApi.getAll({ limit: 100, page: 1 });
      if (Array.isArray(result?.items)) {
        setCompanies(result.items);
      } else if (Array.isArray(result)) {
        setCompanies(result);
      } else {
        setCompanies([]);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load partner companies");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setLogoFile(file);
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
    } else {
      setLogoPreview("");
    }
  };

  const createCompany = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("Company name is required");
      return;
    }
    if (!logoFile) {
      setError("Partner logo image is required");
      return;
    }

    try {
      setError(initialMessage);
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("website", website.trim());
      formData.append("displayOrder", displayOrder);
      formData.append("isActive", String(isActive));
      formData.append("logo", logoFile);

      await partnerCompaniesApi.create(formData);
      setMessage("Partner company created successfully");
      setName("");
      setWebsite("");
      setDisplayOrder("0");
      setIsActive(true);
      setLogoFile(null);
      setLogoPreview("");
      await loadCompanies();
    } catch (err: any) {
      setError(err?.message || "Failed to create partner company");
    }
  };

  const deleteCompany = async (id: string) => {
    if (!window.confirm("Delete this partner company?")) return;

    try {
      setError(initialMessage);
      await partnerCompaniesApi.delete(id);
      setMessage("Partner company deleted successfully");
      await loadCompanies();
    } catch (err: any) {
      setError(err?.message || "Failed to delete partner company");
    }
  };

  return (
    <div>
      <PageMeta
        title="Partner Companies | Uomo Dashboard"
        description="Upload and manage partner company logos displayed on the home page"
      />
      <PageBreadcrumb pageTitle="Partner Companies" />

      <div className="space-y-4">
        {message && (
          <div className="rounded-md bg-green-100 text-green-800 p-3">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-red-100 text-red-800 p-3">{error}</div>
        )}
      </div>

      {/* Create Form */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
        <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
          Upload Partner Logo
        </h2>

        <form onSubmit={createCompany} className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Company Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Nike"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Website URL
            </label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://example.com"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Display Order
            </label>
            <input
              type="number"
              min="0"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-3 pt-6">
            <input
              type="checkbox"
              id="isActive"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-brand-500"
            />
            <label
              htmlFor="isActive"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Show on home page
            </label>
          </div>

          <div className="flex flex-col gap-2 sm:col-span-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Logo Image *
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            {logoPreview && (
              <div className="flex h-20 w-40 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
                <img
                  src={logoPreview}
                  alt="Logo preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            )}
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
            >
              Upload Partner Logo
            </button>
          </div>
        </form>
      </div>

      {/* Companies Table */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="p-5">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Partner Companies
          </h2>
        </div>

        {isLoading ? (
          <p className="px-5 pb-5 text-sm text-gray-500">Loading...</p>
        ) : companies.length === 0 ? (
          <p className="px-5 pb-5 text-sm text-gray-500">
            No partner companies found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableCell
                    isHeader
                    className="px-5 py-3 text-start text-sm font-semibold"
                  >
                    Logo
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-5 py-3 text-start text-sm font-semibold"
                  >
                    Name
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-5 py-3 text-start text-sm font-semibold"
                  >
                    Website
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-5 py-3 text-start text-sm font-semibold"
                  >
                    Order
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-5 py-3 text-start text-sm font-semibold"
                  >
                    Status
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-5 py-3 text-start text-sm font-semibold"
                  >
                    Actions
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies.map((company) => (
                  <TableRow key={company._id}>
                    <TableCell className="px-5 py-3">
                      <div className="flex h-12 w-20 items-center justify-center rounded-lg border border-gray-100 bg-gray-50 p-2 dark:border-gray-700 dark:bg-gray-800">
                        <img
                          src={company.logoUrl}
                          alt={company.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-3 text-sm font-medium text-gray-800 dark:text-white/90">
                      {company.name}
                    </TableCell>
                    <TableCell className="px-5 py-3 text-sm text-gray-500">
                      {company.website ? (
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-brand-500 hover:underline"
                        >
                          {company.website}
                        </a>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="px-5 py-3 text-sm text-gray-500">
                      {company.displayOrder ?? 0}
                    </TableCell>
                    <TableCell className="px-5 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          company.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {company.isActive ? "Active" : "Hidden"}
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-3">
                      <button
                        onClick={() => deleteCompany(company._id)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                      >
                        Delete
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}

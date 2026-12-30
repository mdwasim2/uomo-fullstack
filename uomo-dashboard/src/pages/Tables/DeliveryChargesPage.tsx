import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { deliveryChargesApi } from "../../utils/apiClient";
import { getAuthUser } from "../../utils/auth";

type DeliverySettings = {
  insideDhakaAmount: number;
  outsideDhakaAmount: number;
  insideDhakaLabel: string;
  outsideDhakaLabel: string;
  currency: string;
  updatedAt?: string | null;
};

type DeliveryPreview = {
  amount: number;
  zone: "inside_dhaka" | "outside_dhaka";
  label: string;
  currency: string;
};

const bdDistricts = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokati",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

const defaultSettings: DeliverySettings = {
  insideDhakaAmount: 60,
  outsideDhakaAmount: 120,
  insideDhakaLabel: "Inside Dhaka",
  outsideDhakaLabel: "Outside Dhaka",
  currency: "BDT",
  updatedAt: null,
};

export default function DeliveryChargesPage() {
  const [userRole, setUserRole] = useState("");
  const [settings, setSettings] = useState<DeliverySettings>(defaultSettings);
  const [insideDhakaAmount, setInsideDhakaAmount] = useState("60");
  const [outsideDhakaAmount, setOutsideDhakaAmount] = useState("120");
  const [insideDhakaLabel, setInsideDhakaLabel] = useState("Inside Dhaka");
  const [outsideDhakaLabel, setOutsideDhakaLabel] = useState("Outside Dhaka");
  const [currency, setCurrency] = useState("BDT");
  const [testDistrict, setTestDistrict] = useState("Dhaka");
  const [preview, setPreview] = useState<DeliveryPreview | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadSettings = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response =
        (await deliveryChargesApi.getSettings()) as DeliverySettings;
      const nextSettings = {
        ...defaultSettings,
        ...response,
      };

      setSettings(nextSettings);
      setInsideDhakaAmount(String(nextSettings.insideDhakaAmount));
      setOutsideDhakaAmount(String(nextSettings.outsideDhakaAmount));
      setInsideDhakaLabel(nextSettings.insideDhakaLabel);
      setOutsideDhakaLabel(nextSettings.outsideDhakaLabel);
      setCurrency(nextSettings.currency || "BDT");
    } catch (loadError: any) {
      setError(loadError?.message || "Failed to load delivery charge settings");
    } finally {
      setIsLoading(false);
    }
  };

  const loadPreview = async (district: string) => {
    if (!district) {
      setPreview(null);
      return;
    }

    try {
      setIsPreviewLoading(true);
      const result = (await deliveryChargesApi.getByLocation({
        district,
      })) as DeliveryPreview;
      setPreview(result);
    } catch (_previewError) {
      setPreview(null);
    } finally {
      setIsPreviewLoading(false);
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
      loadSettings();
      loadPreview(testDistrict);
    }
  }, [userRole]);

  useEffect(() => {
    if (userRole !== "admin") return;
    loadPreview(testDistrict);
  }, [testDistrict]);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();

    const insideAmount = Number(insideDhakaAmount);
    const outsideAmount = Number(outsideDhakaAmount);

    if (!Number.isFinite(insideAmount) || insideAmount < 0) {
      setError("Inside Dhaka amount must be 0 or greater");
      return;
    }

    if (!Number.isFinite(outsideAmount) || outsideAmount < 0) {
      setError("Outside Dhaka amount must be 0 or greater");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      setMessage("");

      const result = (await deliveryChargesApi.updateSettings({
        insideDhakaAmount: insideAmount,
        outsideDhakaAmount: outsideAmount,
        insideDhakaLabel: insideDhakaLabel.trim() || "Inside Dhaka",
        outsideDhakaLabel: outsideDhakaLabel.trim() || "Outside Dhaka",
        currency: currency.trim().toUpperCase() || "BDT",
      })) as { settings: DeliverySettings; message?: string };

      const nextSettings = {
        ...defaultSettings,
        ...result.settings,
      };

      setSettings(nextSettings);
      setInsideDhakaAmount(String(nextSettings.insideDhakaAmount));
      setOutsideDhakaAmount(String(nextSettings.outsideDhakaAmount));
      setInsideDhakaLabel(nextSettings.insideDhakaLabel);
      setOutsideDhakaLabel(nextSettings.outsideDhakaLabel);
      setCurrency(nextSettings.currency || "BDT");
      setMessage(result.message || "Delivery charge settings updated");
      await loadPreview(testDistrict);
    } catch (saveError: any) {
      setError(saveError?.message || "Failed to save delivery charge settings");
    } finally {
      setIsSaving(false);
    }
  };

  if (userRole !== "admin") {
    return (
      <div>
        <PageMeta
          title="Delivery Charge Settings | Uomo Dashboard"
          description="Admin-only delivery charge configuration"
        />
        <PageBreadcrumb pageTitle="Delivery Charge Settings" />
        <div className="p-4 bg-yellow-100 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-800">
            Access denied. Delivery charge management is only available to admin
            users.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageMeta
        title="Delivery Charge Settings | Uomo Dashboard"
        description="Manage inside Dhaka and outside Dhaka shipping charges"
      />
      <PageBreadcrumb pageTitle="Delivery Charge Settings" />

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
          <h3 className="mb-4 text-lg font-semibold">
            Manage Delivery Charges
          </h3>

          <form
            onSubmit={handleSave}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Inside Dhaka Amount
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={insideDhakaAmount}
                onChange={(event) => setInsideDhakaAmount(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Outside Dhaka Amount
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={outsideDhakaAmount}
                onChange={(event) => setOutsideDhakaAmount(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Inside Dhaka Label
              </label>
              <input
                type="text"
                value={insideDhakaLabel}
                onChange={(event) => setInsideDhakaLabel(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Outside Dhaka Label
              </label>
              <input
                type="text"
                value={outsideDhakaLabel}
                onChange={(event) => setOutsideDhakaLabel(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Currency
              </label>
              <input
                type="text"
                value={currency}
                onChange={(event) =>
                  setCurrency(event.target.value.toUpperCase())
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 uppercase"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={isSaving || isLoading}
                className="rounded-lg bg-brand-600 px-4 py-2 text-white disabled:opacity-60"
              >
                {isSaving ? "Saving..." : "Save Delivery Charges"}
              </button>
            </div>
          </form>

          <p className="mt-4 text-xs text-gray-500">
            Last updated:{" "}
            {settings.updatedAt
              ? new Date(settings.updatedAt).toLocaleString()
              : "Not updated yet"}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="mb-4 text-lg font-semibold">
            District Charge Preview
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                District
              </label>
              <select
                value={testDistrict}
                onChange={(event) => setTestDistrict(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              >
                {bdDistricts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-lg border border-gray-200 p-3 bg-gray-50">
              {isPreviewLoading ? (
                <p className="text-sm text-gray-600">Checking charge...</p>
              ) : preview ? (
                <div className="text-sm text-gray-700 space-y-1">
                  <p>
                    Zone: <span className="font-semibold">{preview.label}</span>
                  </p>
                  <p>
                    Amount:{" "}
                    <span className="font-semibold">
                      {preview.amount} {preview.currency}
                    </span>
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-600">No preview available.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

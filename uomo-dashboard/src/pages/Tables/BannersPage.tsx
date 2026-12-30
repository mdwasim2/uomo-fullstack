import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { bannersApi } from "../../utils/apiClient";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

type Banner = {
  _id: string;
  bgImage: string;
  title?: string;
  subtitle?: string;
  isActive?: boolean;
  createdAt?: string;
};

const initialMessage = "";

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [bgImage, setBgImage] = useState<File | null>(null);
  const [bgImagePreview, setBgImagePreview] = useState("");

  const [editingBannerId, setEditingBannerId] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editSubtitle, setEditSubtitle] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);
  const [editBgImage, setEditBgImage] = useState<File | null>(null);
  const [editBgImagePreview, setEditBgImagePreview] = useState("");

  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState(initialMessage);
  const [isLoading, setIsLoading] = useState(false);

  const loadBanners = async () => {
    setIsLoading(true);
    try {
      setError(initialMessage);
      const result = await bannersApi.getAll({
        limit: 100,
        page: 1,
        sort: "-createdAt",
      });

      if (Array.isArray(result?.items)) {
        setBanners(result.items);
      } else if (Array.isArray(result)) {
        setBanners(result);
      } else {
        setBanners([]);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load banners");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const handleCreateImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] || null;
    setBgImage(file);
    if (file) {
      setBgImagePreview(URL.createObjectURL(file));
    } else {
      setBgImagePreview("");
    }
  };

  const handleEditImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] || null;
    setEditBgImage(file);
    if (file) {
      setEditBgImagePreview(URL.createObjectURL(file));
    }
  };

  const createBanner = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!bgImage) {
      setError("Banner background image is required");
      return;
    }

    try {
      setError(initialMessage);
      const formData = new FormData();
      if (title.trim()) formData.append("title", title.trim());
      if (subtitle.trim()) formData.append("subtitle", subtitle.trim());
      formData.append("isActive", String(isActive));
      formData.append("bgImage", bgImage);

      await bannersApi.create(formData);
      setMessage("Banner created successfully");
      setTitle("");
      setSubtitle("");
      setIsActive(true);
      setBgImage(null);
      setBgImagePreview("");
      await loadBanners();
    } catch (err: any) {
      setError(err?.message || "Failed to create banner");
    }
  };

  const startEditBanner = (banner: Banner) => {
    setError(initialMessage);
    setMessage(initialMessage);
    setEditingBannerId(banner._id);
    setEditTitle(banner.title || "");
    setEditSubtitle(banner.subtitle || "");
    setEditIsActive(Boolean(banner.isActive));
    setEditBgImage(null);
    setEditBgImagePreview(banner.bgImage || "");
  };

  const resetEditBannerForm = () => {
    setEditingBannerId("");
    setEditTitle("");
    setEditSubtitle("");
    setEditIsActive(true);
    setEditBgImage(null);
    setEditBgImagePreview("");
  };

  const updateBanner = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!editingBannerId) {
      setError("Please select a banner to edit");
      return;
    }

    try {
      setError(initialMessage);
      const formData = new FormData();
      formData.append("title", editTitle.trim());
      formData.append("subtitle", editSubtitle.trim());
      formData.append("isActive", String(editIsActive));
      if (editBgImage) {
        formData.append("bgImage", editBgImage);
      }

      await bannersApi.update(editingBannerId, formData);
      setMessage("Banner updated successfully");
      resetEditBannerForm();
      await loadBanners();
    } catch (err: any) {
      setError(err?.message || "Failed to update banner");
    }
  };

  const deleteBanner = async (id: string) => {
    if (!window.confirm("Delete this banner?")) return;

    try {
      setError(initialMessage);
      await bannersApi.delete(id);
      setMessage("Banner deleted successfully");
      if (editingBannerId === id) {
        resetEditBannerForm();
      }
      await loadBanners();
    } catch (err: any) {
      setError(err?.message || "Failed to delete banner");
    }
  };

  return (
    <div>
      <PageMeta
        title="Banner Management | Uomo Dashboard"
        description="Create, update and delete banners"
      />
      <PageBreadcrumb pageTitle="Banner Management" />

      <div className="space-y-4">
        {message && (
          <div className="rounded-md bg-green-100 text-green-800 p-3">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-red-100 text-red-800 p-3">{error}</div>
        )}

        <div className="grid gap-6 ">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="mb-4 text-lg font-semibold">Create Banner</h3>
            <form onSubmit={createBanner} className="space-y-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Title (optional)"
              />
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Subtitle (optional)"
              />
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4"
                />
                Active banner
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleCreateImageChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              />
              {bgImagePreview && (
                <div>
                  <p className="text-xs text-gray-500">Preview:</p>
                  <img
                    src={bgImagePreview}
                    alt="Banner preview"
                    className="mt-1 h-24 w-full rounded border border-gray-200 object-cover"
                  />
                </div>
              )}
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
              >
                Add Banner
              </button>
            </form>
          </div>

          {editingBannerId && (
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h3 className="mb-4 text-lg font-semibold">Update Banner</h3>
              <form onSubmit={updateBanner} className="space-y-3">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  placeholder="Title"
                />
                <input
                  type="text"
                  value={editSubtitle}
                  onChange={(e) => setEditSubtitle(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  placeholder="Subtitle"
                />
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={editIsActive}
                    onChange={(e) => setEditIsActive(e.target.checked)}
                    className="h-4 w-4"
                  />
                  Active banner
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleEditImageChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                />
                {editBgImagePreview && (
                  <div>
                    <p className="text-xs text-gray-500">Preview:</p>
                    <img
                      src={editBgImagePreview}
                      alt="Edit banner preview"
                      className="mt-1 h-24 w-full rounded border border-gray-200 object-cover"
                    />
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
                  >
                    Update Banner
                  </button>
                  <button
                    type="button"
                    onClick={resetEditBannerForm}
                    className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="mb-4 text-lg font-semibold">Banner List</h3>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 text-left">
                <TableRow>
                  <TableCell isHeader className="px-4 py-2">
                    Image
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Title
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Subtitle
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Active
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
                      Loading banners...
                    </TableCell>
                  </TableRow>
                ) : banners.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="px-4 py-4 text-gray-500">
                      No banners found
                    </TableCell>
                  </TableRow>
                ) : (
                  banners.map((banner) => (
                    <TableRow key={banner._id}>
                      <TableCell className="px-4 py-2">
                        {banner.bgImage ? (
                          <img
                            src={banner.bgImage}
                            alt={banner.title || "Banner image"}
                            className="h-14 w-24 rounded border border-gray-200 object-cover"
                          />
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {banner.title || "-"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {banner.subtitle || "-"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {banner.isActive ? "Yes" : "No"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        <button
                          onClick={() => startEditBanner(banner)}
                          className="mr-2 rounded px-2 py-1 text-xs text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteBanner(banner._id)}
                          className="rounded px-2 py-1 text-xs text-red-700 ring-1 ring-red-200 hover:bg-red-50"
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
      </div>
    </div>
  );
}

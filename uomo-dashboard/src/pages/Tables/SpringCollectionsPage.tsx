import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { springCollectionsApi } from "../../utils/apiClient";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

type SpringCollection = {
  _id: string;
  bgImage: string;
  title?: string;
  subtitle?: string;
  label?: string;
  buttonText?: string;
  buttonLink?: string;
  countdownEndDate: string;
  isActive?: boolean;
};

const initialMessage = "";

export default function SpringCollectionsPage() {
  const [items, setItems] = useState<SpringCollection[]>([]);
  const [title, setTitle] = useState("Spring");
  const [subtitle, setSubtitle] = useState("Collection");
  const [label, setLabel] = useState("DEAL OF THE WEEK");
  const [buttonText, setButtonText] = useState("SHOP NOW");
  const [buttonLink, setButtonLink] = useState("/shop");
  const [countdownEndDate, setCountdownEndDate] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [bgImage, setBgImage] = useState<File | null>(null);
  const [bgImagePreview, setBgImagePreview] = useState("");

  const [editingId, setEditingId] = useState("");
  const [editTitle, setEditTitle] = useState("Spring");
  const [editSubtitle, setEditSubtitle] = useState("Collection");
  const [editLabel, setEditLabel] = useState("DEAL OF THE WEEK");
  const [editButtonText, setEditButtonText] = useState("SHOP NOW");
  const [editButtonLink, setEditButtonLink] = useState("/shop");
  const [editCountdownEndDate, setEditCountdownEndDate] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);
  const [editBgImage, setEditBgImage] = useState<File | null>(null);
  const [editBgImagePreview, setEditBgImagePreview] = useState("");

  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState(initialMessage);
  const [isLoading, setIsLoading] = useState(false);

  const loadItems = async () => {
    setIsLoading(true);
    try {
      setError(initialMessage);
      const result = await springCollectionsApi.getAll({
        limit: 100,
        page: 1,
        sort: "-createdAt",
      });

      if (Array.isArray(result?.items)) {
        setItems(result.items);
      } else if (Array.isArray(result)) {
        setItems(result);
      } else {
        setItems([]);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load spring collections");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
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

  const formatForInput = (dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "";
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  };

  const createItem = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!bgImage) {
      setError("Background image is required");
      return;
    }

    if (!countdownEndDate) {
      setError("Countdown end date is required");
      return;
    }

    try {
      setError(initialMessage);
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("subtitle", subtitle.trim());
      formData.append("label", label.trim());
      formData.append("buttonText", buttonText.trim());
      formData.append("buttonLink", buttonLink.trim() || "/shop");
      formData.append(
        "countdownEndDate",
        new Date(countdownEndDate).toISOString(),
      );
      formData.append("isActive", String(isActive));
      formData.append("bgImage", bgImage);

      await springCollectionsApi.create(formData);
      setMessage("Spring collection created successfully");
      setTitle("Spring");
      setSubtitle("Collection");
      setLabel("DEAL OF THE WEEK");
      setButtonText("SHOP NOW");
      setButtonLink("/shop");
      setCountdownEndDate("");
      setIsActive(true);
      setBgImage(null);
      setBgImagePreview("");
      await loadItems();
    } catch (err: any) {
      setError(err?.message || "Failed to create spring collection");
    }
  };

  const startEdit = (item: SpringCollection) => {
    setError(initialMessage);
    setMessage(initialMessage);
    setEditingId(item._id);
    setEditTitle(item.title || "Spring");
    setEditSubtitle(item.subtitle || "Collection");
    setEditLabel(item.label || "DEAL OF THE WEEK");
    setEditButtonText(item.buttonText || "SHOP NOW");
    setEditButtonLink(item.buttonLink || "/shop");
    setEditCountdownEndDate(formatForInput(item.countdownEndDate));
    setEditIsActive(Boolean(item.isActive));
    setEditBgImage(null);
    setEditBgImagePreview(item.bgImage || "");
  };

  const resetEdit = () => {
    setEditingId("");
    setEditTitle("Spring");
    setEditSubtitle("Collection");
    setEditLabel("DEAL OF THE WEEK");
    setEditButtonText("SHOP NOW");
    setEditButtonLink("/shop");
    setEditCountdownEndDate("");
    setEditIsActive(true);
    setEditBgImage(null);
    setEditBgImagePreview("");
  };

  const updateItem = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!editingId) {
      setError("Please select an item to edit");
      return;
    }

    if (!editCountdownEndDate) {
      setError("Countdown end date is required");
      return;
    }

    try {
      setError(initialMessage);
      const formData = new FormData();
      formData.append("title", editTitle.trim());
      formData.append("subtitle", editSubtitle.trim());
      formData.append("label", editLabel.trim());
      formData.append("buttonText", editButtonText.trim());
      formData.append("buttonLink", editButtonLink.trim() || "/shop");
      formData.append(
        "countdownEndDate",
        new Date(editCountdownEndDate).toISOString(),
      );
      formData.append("isActive", String(editIsActive));
      if (editBgImage) {
        formData.append("bgImage", editBgImage);
      }

      await springCollectionsApi.update(editingId, formData);
      setMessage("Spring collection updated successfully");
      resetEdit();
      await loadItems();
    } catch (err: any) {
      setError(err?.message || "Failed to update spring collection");
    }
  };

  const deleteItem = async (id: string) => {
    if (!window.confirm("Delete this spring collection?")) return;

    try {
      setError(initialMessage);
      await springCollectionsApi.delete(id);
      setMessage("Spring collection deleted successfully");
      if (editingId === id) {
        resetEdit();
      }
      await loadItems();
    } catch (err: any) {
      setError(err?.message || "Failed to delete spring collection");
    }
  };

  return (
    <div>
      <PageMeta
        title="Spring Collection Management | Uomo Dashboard"
        description="Manage home countdown spring collection section"
      />
      <PageBreadcrumb pageTitle="Spring Collection Management" />

      <div className="space-y-4">
        {message && (
          <div className="rounded-md bg-green-100 text-green-800 p-3">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-red-100 text-red-800 p-3">{error}</div>
        )}

        <div className="grid gap-6">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="mb-4 text-lg font-semibold">
              Create Spring Collection
            </h3>
            <form onSubmit={createItem} className="space-y-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Title"
              />
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Subtitle"
              />
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Label"
              />
              <input
                type="text"
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Button text"
              />
              <input
                type="text"
                value={buttonLink}
                onChange={(e) => setButtonLink(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Button link"
              />
              <input
                type="datetime-local"
                value={countdownEndDate}
                onChange={(e) => setCountdownEndDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              />
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4"
                />
                Active section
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
                    alt="Spring collection preview"
                    className="mt-1 h-24 w-full rounded border border-gray-200 object-cover"
                  />
                </div>
              )}
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
              >
                Add Spring Collection
              </button>
            </form>
          </div>

          {editingId && (
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h3 className="mb-4 text-lg font-semibold">
                Update Spring Collection
              </h3>
              <form onSubmit={updateItem} className="space-y-3">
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
                <input
                  type="text"
                  value={editLabel}
                  onChange={(e) => setEditLabel(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  placeholder="Label"
                />
                <input
                  type="text"
                  value={editButtonText}
                  onChange={(e) => setEditButtonText(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  placeholder="Button text"
                />
                <input
                  type="text"
                  value={editButtonLink}
                  onChange={(e) => setEditButtonLink(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  placeholder="Button link"
                />
                <input
                  type="datetime-local"
                  value={editCountdownEndDate}
                  onChange={(e) => setEditCountdownEndDate(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                />
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={editIsActive}
                    onChange={(e) => setEditIsActive(e.target.checked)}
                    className="h-4 w-4"
                  />
                  Active section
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
                      alt="Edit spring collection preview"
                      className="mt-1 h-24 w-full rounded border border-gray-200 object-cover"
                    />
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
                  >
                    Update Spring Collection
                  </button>
                  <button
                    type="button"
                    onClick={resetEdit}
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
          <h3 className="mb-4 text-lg font-semibold">Spring Collection List</h3>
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
                    End Date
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
                    <TableCell colSpan={6} className="px-4 py-4 text-gray-500">
                      Loading spring collections...
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="px-4 py-4 text-gray-500">
                      No spring collections found
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell className="px-4 py-2">
                        {item.bgImage ? (
                          <img
                            src={item.bgImage}
                            alt={item.title || "Spring collection image"}
                            className="h-14 w-24 rounded border border-gray-200 object-cover"
                          />
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {item.title || "-"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {item.subtitle || "-"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {item.countdownEndDate
                          ? new Date(item.countdownEndDate).toLocaleString()
                          : "-"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {item.isActive ? "Yes" : "No"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        <button
                          onClick={() => startEdit(item)}
                          className="mr-2 rounded px-2 py-1 text-xs text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteItem(item._id)}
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

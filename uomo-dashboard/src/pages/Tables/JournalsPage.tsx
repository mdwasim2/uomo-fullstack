import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { journalsApi } from "../../utils/apiClient";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

type JournalItem = {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  coverImage: string;
  category?: string;
  author?: string;
  isActive?: boolean;
  publishedAt?: string;
};

const initialMessage = "";

const formatForInput = (dateString?: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";

  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

export default function JournalsPage() {
  const [items, setItems] = useState<JournalItem[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("General");
  const [author, setAuthor] = useState("Admin");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [publishedAt, setPublishedAt] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState("");

  const [editingId, setEditingId] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editCategory, setEditCategory] = useState("General");
  const [editAuthor, setEditAuthor] = useState("Admin");
  const [editExcerpt, setEditExcerpt] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editPublishedAt, setEditPublishedAt] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);
  const [editCoverImage, setEditCoverImage] = useState<File | null>(null);
  const [editCoverImagePreview, setEditCoverImagePreview] = useState("");

  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState(initialMessage);
  const [isLoading, setIsLoading] = useState(false);

  const loadItems = async () => {
    setIsLoading(true);
    try {
      setError(initialMessage);
      const result = await journalsApi.getAll({
        limit: 100,
        page: 1,
        sort: "-publishedAt",
      });

      if (Array.isArray(result?.items)) {
        setItems(result.items);
      } else if (Array.isArray(result)) {
        setItems(result);
      } else {
        setItems([]);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load journals");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const resetCreateForm = () => {
    setTitle("");
    setSlug("");
    setCategory("General");
    setAuthor("Admin");
    setExcerpt("");
    setContent("");
    setPublishedAt("");
    setIsActive(true);
    setCoverImage(null);
    setCoverImagePreview("");
  };

  const resetEditForm = () => {
    setEditingId("");
    setEditTitle("");
    setEditSlug("");
    setEditCategory("General");
    setEditAuthor("Admin");
    setEditExcerpt("");
    setEditContent("");
    setEditPublishedAt("");
    setEditIsActive(true);
    setEditCoverImage(null);
    setEditCoverImagePreview("");
  };

  const handleCreateImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] || null;
    setCoverImage(file);
    if (file) {
      setCoverImagePreview(URL.createObjectURL(file));
    } else {
      setCoverImagePreview("");
    }
  };

  const handleEditImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] || null;
    setEditCoverImage(file);
    if (file) {
      setEditCoverImagePreview(URL.createObjectURL(file));
    }
  };

  const createItem = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (!content.trim()) {
      setError("Content is required");
      return;
    }

    if (!coverImage) {
      setError("Cover image is required");
      return;
    }

    try {
      setError(initialMessage);
      const formData = new FormData();
      formData.append("title", title.trim());
      if (slug.trim()) formData.append("slug", slug.trim());
      formData.append("category", category.trim() || "General");
      formData.append("author", author.trim() || "Admin");
      formData.append("excerpt", excerpt.trim());
      formData.append("content", content.trim());
      formData.append("isActive", String(isActive));
      if (publishedAt) {
        formData.append("publishedAt", new Date(publishedAt).toISOString());
      }
      formData.append("coverImage", coverImage);

      await journalsApi.create(formData);
      setMessage("Journal created successfully");
      resetCreateForm();
      await loadItems();
    } catch (err: any) {
      setError(err?.message || "Failed to create journal");
    }
  };

  const startEdit = (item: JournalItem) => {
    setError(initialMessage);
    setMessage(initialMessage);
    setEditingId(item._id);
    setEditTitle(item.title || "");
    setEditSlug(item.slug || "");
    setEditCategory(item.category || "General");
    setEditAuthor(item.author || "Admin");
    setEditExcerpt(item.excerpt || "");
    setEditContent(item.content || "");
    setEditPublishedAt(formatForInput(item.publishedAt));
    setEditIsActive(Boolean(item.isActive));
    setEditCoverImage(null);
    setEditCoverImagePreview(item.coverImage || "");
  };

  const updateItem = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!editingId) {
      setError("Please select a journal to edit");
      return;
    }

    if (!editTitle.trim()) {
      setError("Title is required");
      return;
    }

    if (!editContent.trim()) {
      setError("Content is required");
      return;
    }

    try {
      setError(initialMessage);
      const formData = new FormData();
      formData.append("title", editTitle.trim());
      if (editSlug.trim()) formData.append("slug", editSlug.trim());
      formData.append("category", editCategory.trim() || "General");
      formData.append("author", editAuthor.trim() || "Admin");
      formData.append("excerpt", editExcerpt.trim());
      formData.append("content", editContent.trim());
      formData.append("isActive", String(editIsActive));
      if (editPublishedAt) {
        formData.append("publishedAt", new Date(editPublishedAt).toISOString());
      }
      if (editCoverImage) {
        formData.append("coverImage", editCoverImage);
      }

      await journalsApi.update(editingId, formData);
      setMessage("Journal updated successfully");
      resetEditForm();
      await loadItems();
    } catch (err: any) {
      setError(err?.message || "Failed to update journal");
    }
  };

  const deleteItem = async (id: string) => {
    if (!window.confirm("Delete this journal?")) return;

    try {
      setError(initialMessage);
      await journalsApi.delete(id);
      setMessage("Journal deleted successfully");
      if (editingId === id) {
        resetEditForm();
      }
      await loadItems();
    } catch (err: any) {
      setError(err?.message || "Failed to delete journal");
    }
  };

  return (
    <div>
      <PageMeta
        title="Journal Management | Uomo Dashboard"
        description="Create, update and delete journal posts"
      />
      <PageBreadcrumb pageTitle="Journal Management" />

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
            <h3 className="mb-4 text-lg font-semibold">Create Journal</h3>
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
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Slug (optional)"
              />
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Category"
              />
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Author"
              />
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="min-h-28 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Excerpt"
              />
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-48 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Content"
              />
              <input
                type="datetime-local"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              />
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4"
                />
                Active journal
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleCreateImageChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              />
              {coverImagePreview && (
                <div>
                  <p className="text-xs text-gray-500">Preview:</p>
                  <img
                    src={coverImagePreview}
                    alt="Journal preview"
                    className="mt-1 h-24 w-full rounded border border-gray-200 object-cover"
                  />
                </div>
              )}
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
              >
                Add Journal
              </button>
            </form>
          </div>

          {editingId && (
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h3 className="mb-4 text-lg font-semibold">Update Journal</h3>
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
                  value={editSlug}
                  onChange={(e) => setEditSlug(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  placeholder="Slug"
                />
                <input
                  type="text"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  placeholder="Category"
                />
                <input
                  type="text"
                  value={editAuthor}
                  onChange={(e) => setEditAuthor(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  placeholder="Author"
                />
                <textarea
                  value={editExcerpt}
                  onChange={(e) => setEditExcerpt(e.target.value)}
                  className="min-h-28 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  placeholder="Excerpt"
                />
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="min-h-48 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  placeholder="Content"
                />
                <input
                  type="datetime-local"
                  value={editPublishedAt}
                  onChange={(e) => setEditPublishedAt(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                />
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={editIsActive}
                    onChange={(e) => setEditIsActive(e.target.checked)}
                    className="h-4 w-4"
                  />
                  Active journal
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleEditImageChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                />
                {editCoverImagePreview && (
                  <div>
                    <p className="text-xs text-gray-500">Preview:</p>
                    <img
                      src={editCoverImagePreview}
                      alt="Edit journal preview"
                      className="mt-1 h-24 w-full rounded border border-gray-200 object-cover"
                    />
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
                  >
                    Update Journal
                  </button>
                  <button
                    type="button"
                    onClick={resetEditForm}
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
          <h3 className="mb-4 text-lg font-semibold">Journal List</h3>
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
                    Category
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Author
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Published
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
                    <TableCell colSpan={7} className="px-4 py-4 text-gray-500">
                      Loading journals...
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="px-4 py-4 text-gray-500">
                      No journals found
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell className="px-4 py-2">
                        {item.coverImage ? (
                          <img
                            src={item.coverImage}
                            alt={item.title}
                            className="h-16 w-20 rounded object-cover"
                          />
                        ) : (
                          <span className="text-gray-400">No image</span>
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-2">{item.title}</TableCell>
                      <TableCell className="px-4 py-2">
                        {item.category || "-"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {item.author || "-"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {item.publishedAt
                          ? new Date(item.publishedAt).toLocaleDateString()
                          : "-"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {item.isActive ? "Yes" : "No"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEdit(item)}
                            className="rounded bg-blue-50 px-3 py-1 text-sm text-blue-600 hover:bg-blue-100"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteItem(item._id)}
                            className="rounded bg-red-50 px-3 py-1 text-sm text-red-600 hover:bg-red-100"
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

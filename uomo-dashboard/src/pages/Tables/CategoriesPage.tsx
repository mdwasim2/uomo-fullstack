import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { categoriesApi, subcategoriesApi } from "../../utils/apiClient";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

type Category = {
  _id: string;
  title: string;
  image?: string;
  isActive?: boolean;
  slotPosition?: number;
};

type Subcategory = {
  _id: string;
  title: string;
  category: { _id: string; title: string } | string;
  image?: string;
  isActive?: boolean;
};

const initialMessage = "";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [categoryImage, setCategoryImage] = useState<File | null>(null);
  const [categoryImagePreview, setCategoryImagePreview] = useState("");
  const [categorySlotPosition, setCategorySlotPosition] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState("");
  const [editCategoryName, setEditCategoryName] = useState("");
  const [editCategorySlotPosition, setEditCategorySlotPosition] = useState("");
  const [editCategoryImage, setEditCategoryImage] = useState<File | null>(null);
  const [editCategoryImagePreview, setEditCategoryImagePreview] = useState("");
  const [subcategoryName, setSubcategoryName] = useState("");
  const [subcategoryImage, setSubcategoryImage] = useState<File | null>(null);
  const [subcategoryImagePreview, setSubcategoryImagePreview] = useState("");
  const [editingSubcategoryId, setEditingSubcategoryId] = useState("");
  const [editSubcategoryName, setEditSubcategoryName] = useState("");
  const [editSubcategoryCategory, setEditSubcategoryCategory] = useState("");
  const [editSubcategoryImage, setEditSubcategoryImage] = useState<File | null>(
    null,
  );
  const [editSubcategoryImagePreview, setEditSubcategoryImagePreview] =
    useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState(initialMessage);
  const [isLoading, setIsLoading] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [catResult, subcatResult] = await Promise.all([
        categoriesApi.getAll({ limit: 100 }),
        subcategoriesApi.getAll({ limit: 100 }),
      ]);

      const sortedCategories = [...(catResult?.items ?? [])].sort((a, b) => {
        const aPriority = a?.slotPosition ?? Number.MAX_SAFE_INTEGER;
        const bPriority = b?.slotPosition ?? Number.MAX_SAFE_INTEGER;
        if (aPriority !== bPriority) return aPriority - bPriority;
        return (a?.title || "").localeCompare(b?.title || "");
      });

      setCategories(sortedCategories);
      setSubcategories(subcatResult?.items ?? []);
      if (!selectedCategory && (catResult?.items ?? []).length > 0) {
        setSelectedCategory((catResult.items ?? [])[0]?._id || "");
      }
    } catch (err: any) {
      setError(err?.message || "Unable to load categories/subcategories");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const createCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!categoryName.trim()) {
      setError("Category title is required");
      return;
    }

    try {
      setError(initialMessage);
      const formData = new FormData();
      formData.append("title", categoryName.trim());
      if (categorySlotPosition) {
        formData.append("slotPosition", categorySlotPosition);
      }
      if (categoryImage) {
        formData.append("image", categoryImage);
      }
      const created = await categoriesApi.create(formData);
      setMessage(
        `Category "${created.title || categoryName}" created successfully`,
      );
      setCategoryName("");
      setCategoryImage(null);
      setCategoryImagePreview("");
      setCategorySlotPosition("");
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Creating category failed");
    }
  };

  const createSubcategory = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!subcategoryName.trim()) {
      setError("Subcategory title is required");
      return;
    }
    if (!selectedCategory) {
      setError("Please select a parent category for the subcategory");
      return;
    }

    try {
      setError(initialMessage);
      const formData = new FormData();
      formData.append("title", subcategoryName.trim());
      formData.append("category", selectedCategory);
      if (subcategoryImage) {
        formData.append("image", subcategoryImage);
      }
      const created = await subcategoriesApi.create(formData);
      setMessage(
        `Subcategory "${created.title || subcategoryName}" created successfully`,
      );
      setSubcategoryName("");
      setSubcategoryImage(null);
      setSubcategoryImagePreview("");
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Creating subcategory failed");
    }
  };

  const deleteCategory = async (id: string) => {
    if (!window.confirm("Delete this category?")) return;
    try {
      await categoriesApi.delete(id);
      setMessage("Category deleted.");
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Delete category failed");
    }
  };

  const resetEditForm = () => {
    setEditingCategoryId("");
    setEditCategoryName("");
    setEditCategorySlotPosition("");
    setEditCategoryImage(null);
    setEditCategoryImagePreview("");
  };

  const startEditCategory = (category: Category) => {
    setError(initialMessage);
    setMessage(initialMessage);
    setEditingCategoryId(category._id);
    setEditCategoryName(category.title || "");
    setEditCategorySlotPosition(
      category.slotPosition ? String(category.slotPosition) : "",
    );
    setEditCategoryImage(null);
    setEditCategoryImagePreview(category.image || "");
  };

  const handleEditCategoryImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] || null;
    setEditCategoryImage(file);
    if (file) {
      setEditCategoryImagePreview(URL.createObjectURL(file));
    }
  };

  const updateCategory = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!editingCategoryId) {
      setError("Please select a category to edit");
      return;
    }

    if (!editCategoryName.trim()) {
      setError("Category title is required");
      return;
    }

    try {
      setError(initialMessage);
      const formData = new FormData();
      formData.append("title", editCategoryName.trim());
      if (editCategorySlotPosition) {
        formData.append("slotPosition", editCategorySlotPosition);
      }
      if (editCategoryImage) {
        formData.append("image", editCategoryImage);
      }

      const updated = await categoriesApi.update(editingCategoryId, formData);
      setMessage(
        `Category "${updated.title || editCategoryName}" updated successfully`,
      );
      resetEditForm();
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Updating category failed");
    }
  };

  const deleteSubcategory = async (id: string) => {
    if (!window.confirm("Delete this subcategory?")) return;
    try {
      await subcategoriesApi.delete(id);
      setMessage("Subcategory deleted.");
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Delete subcategory failed");
    }
  };

  const resetSubcategoryEditForm = () => {
    setEditingSubcategoryId("");
    setEditSubcategoryName("");
    setEditSubcategoryCategory("");
    setEditSubcategoryImage(null);
    setEditSubcategoryImagePreview("");
  };

  const getSubcategoryParentId = (subcat: Subcategory) => {
    if (typeof subcat.category !== "string") {
      return subcat.category?._id || "";
    }

    const byId = categories.find((cat) => cat._id === subcat.category);
    if (byId) return byId._id;

    const byTitle = categories.find((cat) => cat.title === subcat.category);
    return byTitle?._id || "";
  };

  const startEditSubcategory = (subcategory: Subcategory) => {
    setError(initialMessage);
    setMessage(initialMessage);
    setEditingSubcategoryId(subcategory._id);
    setEditSubcategoryName(subcategory.title || "");
    setEditSubcategoryCategory(getSubcategoryParentId(subcategory));
    setEditSubcategoryImage(null);
    setEditSubcategoryImagePreview(subcategory.image || "");
  };

  const handleEditSubcategoryImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] || null;
    setEditSubcategoryImage(file);
    if (file) {
      setEditSubcategoryImagePreview(URL.createObjectURL(file));
    }
  };

  const updateSubcategory = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!editingSubcategoryId) {
      setError("Please select a subcategory to edit");
      return;
    }

    if (!editSubcategoryName.trim()) {
      setError("Subcategory title is required");
      return;
    }

    if (!editSubcategoryCategory) {
      setError("Please select a parent category for the subcategory");
      return;
    }

    try {
      setError(initialMessage);
      const formData = new FormData();
      formData.append("title", editSubcategoryName.trim());
      formData.append("category", editSubcategoryCategory);
      if (editSubcategoryImage) {
        formData.append("image", editSubcategoryImage);
      }

      const updated = await subcategoriesApi.update(
        editingSubcategoryId,
        formData,
      );
      setMessage(
        `Subcategory "${updated.title || editSubcategoryName}" updated successfully`,
      );
      resetSubcategoryEditForm();
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Updating subcategory failed");
    }
  };

  const handleCategoryImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] || null;
    setCategoryImage(file);
    if (file) {
      setCategoryImagePreview(URL.createObjectURL(file));
    } else {
      setCategoryImagePreview("");
    }
  };

  const handleSubcategoryImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] || null;
    setSubcategoryImage(file);
    if (file) {
      setSubcategoryImagePreview(URL.createObjectURL(file));
    } else {
      setSubcategoryImagePreview("");
    }
  };

  const formatPriority = (value?: number) => {
    if (!value) return "-";
    if (value === 1) return "1st";
    if (value === 2) return "2nd";
    if (value === 3) return "3rd";
    return `${value}th`;
  };

  return (
    <div>
      <PageMeta
        title="Category & Subcategory Management | Uomo Dashboard"
        description="Manage categories and subcategories via backend API"
      />
      <PageBreadcrumb pageTitle="Category Management" />

      <div className="space-y-4">
        {message && (
          <div className="rounded-md bg-green-100 text-green-800 p-3">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-red-100 text-red-800 p-3">{error}</div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/[0.05] dark:bg-white/[0.03]">
            <h3 className="mb-4 text-lg font-semibold">Create Category</h3>
            <form onSubmit={createCategory} className="space-y-3">
              <input
                type="text"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Category title"
              />
              <select
                value={categorySlotPosition}
                onChange={(e) => setCategorySlotPosition(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              >
                <option value="">Select slot priority (optional)</option>
                <option value="1">1st Priority</option>
                <option value="2">2nd Priority</option>
                <option value="3">3rd Priority</option>
                <option value="4">4th Priority</option>
              </select>
              <input
                type="file"
                accept="image/*"
                onChange={handleCategoryImageChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              />
              {categoryImagePreview && (
                <div className="mt-2">
                  <p className="text-xs text-gray-500">Preview:</p>
                  <img
                    src={categoryImagePreview}
                    alt="Category preview"
                    className="mt-1 h-20 w-20 rounded border border-gray-200 object-cover"
                  />
                </div>
              )}
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
              >
                Add Category
              </button>
            </form>

            {editingCategoryId && (
              <div className="mt-6 border-t border-gray-200 pt-4">
                <h3 className="mb-4 text-lg font-semibold">Update Category</h3>
                <form onSubmit={updateCategory} className="space-y-3">
                  <input
                    type="text"
                    value={editCategoryName}
                    onChange={(e) => setEditCategoryName(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    placeholder="Category title"
                  />
                  <select
                    value={editCategorySlotPosition}
                    onChange={(e) =>
                      setEditCategorySlotPosition(e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="">Select slot priority (optional)</option>
                    <option value="1">1st Priority</option>
                    <option value="2">2nd Priority</option>
                    <option value="3">3rd Priority</option>
                    <option value="4">4th Priority</option>
                  </select>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditCategoryImageChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  />
                  {editCategoryImagePreview && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500">Preview:</p>
                      <img
                        src={editCategoryImagePreview}
                        alt="Edit category preview"
                        className="mt-1 h-20 w-20 rounded border border-gray-200 object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
                    >
                      Update Category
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

            <div className="mt-6 overflow-x-auto">
              <h4 className="mb-2 text-sm font-semibold">Categories</h4>
              <Table>
                <TableHeader className="border-b border-gray-100 text-left">
                  <TableRow>
                    <TableCell isHeader className="px-4 py-2">
                      Title
                    </TableCell>
                    <TableCell isHeader className="px-4 py-2">
                      Image
                    </TableCell>
                    <TableCell isHeader className="px-4 py-2">
                      Active
                    </TableCell>
                    <TableCell isHeader className="px-4 py-2">
                      Priority
                    </TableCell>
                    <TableCell isHeader className="px-4 py-2">
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100">
                  {isLoading && (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="px-4 py-4 text-gray-500"
                      >
                        Loading...
                      </TableCell>
                    </TableRow>
                  )}
                  {!isLoading && categories.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="px-4 py-4 text-gray-500"
                      >
                        No categories found
                      </TableCell>
                    </TableRow>
                  )}
                  {!isLoading &&
                    categories.map((category) => (
                      <TableRow key={category._id}>
                        <TableCell className="px-4 py-2">
                          {category.title}
                        </TableCell>
                        <TableCell className="px-4 py-2">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.title}
                              className="h-8 w-8 rounded object-cover"
                            />
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell className="px-4 py-2">
                          {category.isActive ? "Yes" : "No"}
                        </TableCell>
                        <TableCell className="px-4 py-2">
                          {formatPriority(category.slotPosition)}
                        </TableCell>
                        <TableCell className="px-4 py-2">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => startEditCategory(category)}
                              className="rounded px-2 py-1 text-xs text-blue-700 ring-1 ring-blue-200 hover:bg-blue-50"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => deleteCategory(category._id)}
                              className="rounded px-2 py-1 text-xs text-red-700 ring-1 ring-red-200 hover:bg-red-50"
                            >
                              Delete
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/[0.05] dark:bg-white/[0.03]">
            <h3 className="mb-4 text-lg font-semibold">Create Subcategory</h3>
            <form onSubmit={createSubcategory} className="space-y-3">
              <select
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={subcategoryName}
                onChange={(e) => setSubcategoryName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Subcategory title"
              />
              <input
                type="file"
                accept="image/*"
                onChange={handleSubcategoryImageChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              />
              {subcategoryImagePreview && (
                <div className="mt-2">
                  <p className="text-xs text-gray-500">Preview:</p>
                  <img
                    src={subcategoryImagePreview}
                    alt="Subcategory preview"
                    className="mt-1 h-20 w-20 rounded border border-gray-200 object-cover"
                  />
                </div>
              )}
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
              >
                Add Subcategory
              </button>
            </form>

            {editingSubcategoryId && (
              <div className="mt-6 border-t border-gray-200 pt-4">
                <h3 className="mb-4 text-lg font-semibold">
                  Update Subcategory
                </h3>
                <form onSubmit={updateSubcategory} className="space-y-3">
                  <select
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    value={editSubcategoryCategory}
                    onChange={(e) => setEditSubcategoryCategory(e.target.value)}
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={editSubcategoryName}
                    onChange={(e) => setEditSubcategoryName(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    placeholder="Subcategory title"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditSubcategoryImageChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  />
                  {editSubcategoryImagePreview && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500">Preview:</p>
                      <img
                        src={editSubcategoryImagePreview}
                        alt="Edit subcategory preview"
                        className="mt-1 h-20 w-20 rounded border border-gray-200 object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
                    >
                      Update Subcategory
                    </button>
                    <button
                      type="button"
                      onClick={resetSubcategoryEditForm}
                      className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="mt-6 overflow-x-auto">
              <h4 className="mb-2 text-sm font-semibold">Subcategories</h4>
              <Table>
                <TableHeader className="border-b border-gray-100 text-left">
                  <TableRow>
                    <TableCell isHeader className="px-4 py-2">
                      Title
                    </TableCell>
                    <TableCell isHeader className="px-4 py-2">
                      Category
                    </TableCell>
                    <TableCell isHeader className="px-4 py-2">
                      Image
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
                  {!isLoading && subcategories.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="px-4 py-4 text-gray-500"
                      >
                        No subcategories found
                      </TableCell>
                    </TableRow>
                  )}
                  {!isLoading &&
                    subcategories.map((subcat) => {
                      const catName =
                        typeof subcat.category === "string"
                          ? subcat.category
                          : subcat.category?.title || "-";

                      return (
                        <TableRow key={subcat._id}>
                          <TableCell className="px-4 py-2">
                            {subcat.title}
                          </TableCell>
                          <TableCell className="px-4 py-2">{catName}</TableCell>
                          <TableCell className="px-4 py-2">
                            {subcat.image ? (
                              <img
                                src={subcat.image}
                                alt={subcat.title}
                                className="h-8 w-8 rounded object-cover"
                              />
                            ) : (
                              "-"
                            )}
                          </TableCell>
                          <TableCell className="px-4 py-2">
                            {subcat.isActive ? "Yes" : "No"}
                          </TableCell>
                          <TableCell className="px-4 py-2">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => startEditSubcategory(subcat)}
                                className="rounded px-2 py-1 text-xs text-blue-700 ring-1 ring-blue-200 hover:bg-blue-50"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteSubcategory(subcat._id)}
                                className="rounded px-2 py-1 text-xs text-red-700 ring-1 ring-red-200 hover:bg-red-50"
                              >
                                Delete
                              </button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

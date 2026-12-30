import { useEffect, useMemo, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { collectionSectionsApi, productsApi } from "../../utils/apiClient";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

type Product = {
  _id: string;
  name: string;
  category?: string;
  brand?: string;
  price?: number;
  isActive?: boolean;
};

type CollectionSection = {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  displayOrder?: number;
  isHot?: boolean;
  isActive?: boolean;
  productIds?: Product[];
};

const initialMessage = "";

const defaultFormState = {
  title: "",
  description: "",
  displayOrder: 0,
  isHot: false,
  isActive: true,
  productIds: [] as string[],
};

export default function CollectionSectionsPage() {
  const [items, setItems] = useState<CollectionSection[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [formState, setFormState] = useState(defaultFormState);
  const [editingId, setEditingId] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState(initialMessage);
  const [isLoading, setIsLoading] = useState(false);

  const selectedProducts = useMemo(
    () =>
      products.filter((product) => formState.productIds.includes(product._id)),
    [formState.productIds, products],
  );

  const filteredProducts = useMemo(() => {
    const searchTerm = productSearch.trim().toLowerCase();

    if (!searchTerm) {
      return products;
    }

    return products.filter((product) => {
      const haystack = [product.name, product.category, product.brand]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(searchTerm);
    });
  }, [productSearch, products]);

  const loadAllProducts = async () => {
    const limit = 200;
    let page = 1;
    let total = Number.POSITIVE_INFINITY;
    const loadedProducts: Product[] = [];

    while (loadedProducts.length < total) {
      const result = await productsApi.getAll({
        limit,
        page,
        sort: "name",
      });

      const nextItems = Array.isArray(result?.items) ? result.items : [];
      total = Number(result?.total || nextItems.length || 0);
      loadedProducts.push(...nextItems);

      if (nextItems.length < limit || nextItems.length === 0) {
        break;
      }

      page += 1;
    }

    return loadedProducts;
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      setError(initialMessage);

      const [sectionsResult, allProducts] = await Promise.all([
        collectionSectionsApi.getAll({
          limit: 100,
          page: 1,
          sort: "displayOrder",
        }),
        loadAllProducts(),
      ]);

      setItems(
        Array.isArray(sectionsResult?.items) ? sectionsResult.items : [],
      );
      setProducts(allProducts);
    } catch (err: any) {
      setError(err?.message || "Failed to load collection sections");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setFormState(defaultFormState);
    setEditingId("");
  };

  const handleInputChange = (
    field: keyof typeof defaultFormState,
    value: string | number | boolean | string[],
  ) => {
    setFormState((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleProductSelection = (productId: string, checked: boolean) => {
    const nextProductIds = checked
      ? [...formState.productIds, productId]
      : formState.productIds.filter((item) => item !== productId);

    handleInputChange("productIds", [...new Set(nextProductIds)]);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!formState.title.trim()) {
      setError("Title is required");
      return;
    }

    if (!formState.productIds.length) {
      setError("Select at least one product");
      return;
    }

    try {
      setError(initialMessage);
      const payload = {
        title: formState.title.trim(),
        description: formState.description.trim(),
        displayOrder: Number(formState.displayOrder) || 0,
        isHot: formState.isHot,
        isActive: formState.isActive,
        productIds: formState.productIds,
      };

      if (editingId) {
        await collectionSectionsApi.update(editingId, payload);
        setMessage("Collection section updated successfully");
      } else {
        await collectionSectionsApi.create(payload);
        setMessage("Collection section created successfully");
      }

      resetForm();
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Failed to save collection section");
    }
  };

  const startEdit = (item: CollectionSection) => {
    setMessage(initialMessage);
    setError(initialMessage);
    setEditingId(item._id);
    setProductSearch("");
    setFormState({
      title: item.title || "",
      description: item.description || "",
      displayOrder: Number(item.displayOrder) || 0,
      isHot: Boolean(item.isHot),
      isActive: Boolean(item.isActive),
      productIds: Array.isArray(item.productIds)
        ? item.productIds.map((product) => product._id)
        : [],
    });
  };

  const deleteItem = async (id: string) => {
    if (!window.confirm("Delete this collection section?")) return;

    try {
      setError(initialMessage);
      await collectionSectionsApi.delete(id);
      setMessage("Collection section deleted successfully");
      if (editingId === id) {
        resetForm();
      }
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Failed to delete collection section");
    }
  };

  return (
    <div>
      <PageMeta
        title="Collection Section Management | Uomo Dashboard"
        description="Manage dynamic collection sections and featured hot collections"
      />
      <PageBreadcrumb pageTitle="Collection Section Management" />

      <div className="space-y-4">
        {message && (
          <div className="rounded-md bg-green-100 p-3 text-green-800">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-red-100 p-3 text-red-800">{error}</div>
        )}

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="mb-4 text-lg font-semibold">
            {editingId
              ? "Update Collection Section"
              : "Create Collection Section"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              value={formState.title}
              onChange={(event) =>
                handleInputChange("title", event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              placeholder="Section title"
            />
            <textarea
              value={formState.description}
              onChange={(event) =>
                handleInputChange("description", event.target.value)
              }
              className="min-h-[110px] w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              placeholder="Section description"
            />
            <input
              type="number"
              value={formState.displayOrder}
              onChange={(event) =>
                handleInputChange("displayOrder", Number(event.target.value))
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              placeholder="Display order"
              min={0}
            />

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Select products for this collection
              </label>
              <input
                type="text"
                value={productSearch}
                onChange={(event) => setProductSearch(event.target.value)}
                className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                placeholder="Search products by name, category, or brand"
              />
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <span>{products.length} total products</span>
                <span>{selectedProducts.length} selected</span>
                {formState.productIds.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => handleInputChange("productIds", [])}
                    className="rounded border border-gray-300 px-2 py-1 text-gray-700 hover:bg-gray-50"
                  >
                    Clear selection
                  </button>
                ) : null}
              </div>
              <div className="max-h-[320px] overflow-y-auto rounded-lg border border-gray-300">
                <table className="w-full min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="sticky top-0 bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">
                        Select
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">
                        Product
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">
                        Category
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">
                        Price
                      </th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-3 py-4 text-center text-gray-500"
                        >
                          No products found for this search.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((product) => {
                        const checked = formState.productIds.includes(
                          product._id,
                        );

                        return (
                          <tr key={product._id}>
                            <td className="px-3 py-2">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(event) =>
                                  handleProductSelection(
                                    product._id,
                                    event.target.checked,
                                  )
                                }
                                className="h-4 w-4"
                              />
                            </td>
                            <td className="px-3 py-2 font-medium text-gray-800">
                              <div>{product.name}</div>
                              {product.brand ? (
                                <div className="text-xs text-gray-500">
                                  {product.brand}
                                </div>
                              ) : null}
                            </td>
                            <td className="px-3 py-2 text-gray-600">
                              {product.category || "-"}
                            </td>
                            <td className="px-3 py-2 text-gray-600">
                              {typeof product.price === "number"
                                ? `BDT ${product.price}`
                                : "-"}
                            </td>
                            <td className="px-3 py-2 text-gray-600">
                              {product.isActive === false
                                ? "Inactive"
                                : "Active"}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 rounded-lg bg-gray-50 p-3">
                <p className="mb-2 text-sm font-medium text-gray-700">
                  Selected products
                </p>
                {selectedProducts.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No products selected yet.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedProducts.map((product) => (
                      <button
                        key={product._id}
                        type="button"
                        onClick={() =>
                          handleProductSelection(product._id, false)
                        }
                        className="rounded-full bg-white px-3 py-1 text-xs text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100"
                      >
                        {product.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={formState.isHot}
                onChange={(event) =>
                  handleInputChange("isHot", event.target.checked)
                }
                className="h-4 w-4"
              />
              Hot collection section
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={formState.isActive}
                onChange={(event) =>
                  handleInputChange("isActive", event.target.checked)
                }
                className="h-4 w-4"
              />
              Active section
            </label>

            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
              >
                {editingId ? "Update Section" : "Add Section"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="mb-4 text-lg font-semibold">
            Collection Section List
          </h3>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 text-left">
                <TableRow>
                  <TableCell isHeader className="px-4 py-2">
                    Title
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Order
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Hot
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Active
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Products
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
                      Loading collection sections...
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="px-4 py-4 text-gray-500">
                      No collection sections found
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell className="px-4 py-2">{item.title}</TableCell>
                      <TableCell className="px-4 py-2">
                        {item.displayOrder ?? 0}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {item.isHot ? "Yes" : "No"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {item.isActive ? "Yes" : "No"}
                      </TableCell>
                      <TableCell className="px-4 py-2 text-sm text-gray-600">
                        {Array.isArray(item.productIds) &&
                        item.productIds.length > 0
                          ? item.productIds
                              .map((product) => product.name)
                              .join(", ")
                          : "-"}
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

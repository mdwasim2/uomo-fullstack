import { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { limitedEditionsApi, productsApi } from "../../utils/apiClient";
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
  price: number;
  images?: string[];
  image?: string;
};

type LimitedEdition = {
  _id: string;
  product: Product;
  order: number;
  isActive: boolean;
};

export default function LimitedEditionsPage() {
  const [items, setItems] = useState<LimitedEdition[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [order, setOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const [editingId, setEditingId] = useState("");
  const [editOrder, setEditOrder] = useState(0);
  const [editIsActive, setEditIsActive] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const loadItems = async () => {
    setIsLoading(true);
    try {
      setError("");
      const result = await limitedEditionsApi.getAll({
        limit: 100,
        page: 1,
        sort: "order",
      });

      if (Array.isArray(result?.items)) {
        setItems(result.items);
      } else if (Array.isArray(result)) {
        setItems(result);
      } else {
        setItems([]);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load limited editions");
    } finally {
      setIsLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      const result = await productsApi.getAll({
        limit: 1000,
        page: 1,
        sort: "-createdAt",
      });

      if (Array.isArray(result?.items)) {
        setProducts(result.items);
      } else if (Array.isArray(result)) {
        setProducts(result);
      } else {
        setProducts([]);
      }
    } catch (err: any) {
      console.error("Failed to load products", err);
    }
  };

  useEffect(() => {
    loadItems();
    loadProducts();
  }, []);

  const existingProductIds = new Set(
    items.map((i) => i.product?._id).filter(Boolean),
  );

  const availableProducts = products.filter(
    (p) => !existingProductIds.has(p._id),
  );

  const filteredProducts = searchQuery
    ? availableProducts.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : availableProducts;

  const getProductThumb = (product: Product) =>
    (Array.isArray(product?.images) && product.images[0]) ||
    product?.image ||
    "";

  const createItem = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!selectedProduct) {
      setError("Please select a product");
      return;
    }

    try {
      setError("");
      await limitedEditionsApi.create({
        product: selectedProduct,
        order,
        isActive,
      });
      setMessage("Product added to Limited Edition");
      setSelectedProduct("");
      setOrder(0);
      setIsActive(true);
      setSearchQuery("");
      await loadItems();
    } catch (err: any) {
      setError(err?.message || "Failed to add product");
    }
  };

  const startEdit = (item: LimitedEdition) => {
    setError("");
    setMessage("");
    setEditingId(item._id);
    setEditOrder(item.order);
    setEditIsActive(Boolean(item.isActive));
  };

  const resetEdit = () => {
    setEditingId("");
    setEditOrder(0);
    setEditIsActive(true);
  };

  const updateItem = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!editingId) return;

    try {
      setError("");
      await limitedEditionsApi.update(editingId, {
        order: editOrder,
        isActive: editIsActive,
      });
      setMessage("Limited edition item updated");
      resetEdit();
      await loadItems();
    } catch (err: any) {
      setError(err?.message || "Failed to update item");
    }
  };

  const deleteItem = async (id: string) => {
    if (!window.confirm("Remove this product from Limited Edition?")) return;

    try {
      setError("");
      await limitedEditionsApi.delete(id);
      setMessage("Product removed from Limited Edition");
      if (editingId === id) resetEdit();
      await loadItems();
    } catch (err: any) {
      setError(err?.message || "Failed to delete item");
    }
  };

  return (
    <div>
      <PageMeta
        title="Limited Edition Management | Uomo Dashboard"
        description="Manage limited edition product section"
      />
      <PageBreadcrumb pageTitle="Limited Edition Management" />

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
          {/* Create form */}
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="mb-4 text-lg font-semibold">
              Add Product to Limited Edition
            </h3>
            <form onSubmit={createItem} className="space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Search Products
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  placeholder="Type to filter products..."
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Select Product
                </label>
                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                >
                  <option value="">-- Select Product --</option>
                  {filteredProducts.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} — {p.price}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Display Order
                </label>
                <input
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  placeholder="Lower number = shown first"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4"
                />
                Active
              </label>
              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
              >
                Add to Limited Edition
              </button>
            </form>
          </div>

          {/* Edit form */}
          {editingId && (
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h3 className="mb-4 text-lg font-semibold">
                Update Limited Edition Item
              </h3>
              <form onSubmit={updateItem} className="space-y-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={editOrder}
                    onChange={(e) => setEditOrder(Number(e.target.value))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                    placeholder="Display order"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={editIsActive}
                    onChange={(e) => setEditIsActive(e.target.checked)}
                    className="h-4 w-4"
                  />
                  Active
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
                  >
                    Update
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

        {/* List */}
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="mb-4 text-lg font-semibold">Limited Edition Items</h3>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 text-left">
                <TableRow>
                  <TableCell isHeader className="px-4 py-2">
                    Image
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Product Name
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Price
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Order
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
                      Loading limited edition items...
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="px-4 py-4 text-gray-500">
                      No limited edition items found.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell className="px-4 py-2">
                        {getProductThumb(item.product) ? (
                          <img
                            src={getProductThumb(item.product)}
                            alt={item.product?.name}
                            className="h-14 w-14 rounded border border-gray-200 object-cover"
                          />
                        ) : (
                          <span className="text-xs text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {item.product?.name || "Unknown product"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {item.product?.price}
                      </TableCell>
                      <TableCell className="px-4 py-2">{item.order}</TableCell>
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
                          Remove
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

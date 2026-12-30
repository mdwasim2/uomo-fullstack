import { useEffect, useMemo, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { productsApi } from "../../utils/apiClient";
import { getAuthUser } from "../../utils/auth";

type Product = {
  _id: string;
  name: string;
  price: number;
  stock: number;
};

type Variant = {
  _id: string;
  sku?: string;
  price?: number;
  stock?: number;
  color?: string;
  size?: string;
};

const initialMessage = "";

export default function VariantsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [variants, setVariants] = useState<Variant[]>([]);
  const [variantSku, setVariantSku] = useState("");
  const [variantPrice, setVariantPrice] = useState(0);
  const [variantStock, setVariantStock] = useState(0);
  const [variantColor, setVariantColor] = useState("");
  const [variantSize, setVariantSize] = useState("");
  const [variantImages, setVariantImages] = useState<File[]>([]);
  const [variantImagePreviews, setVariantImagePreviews] = useState<string[]>(
    [],
  );
  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState(initialMessage);

  const selectedProduct = useMemo(
    () => products.find((product) => product._id === selectedProductId),
    [products, selectedProductId],
  );

  const loadProducts = async () => {
    try {
      const user = await getAuthUser();
      const productResult =
        user?.role === "merchant"
          ? await productsApi.getMerchantProducts({ limit: 100 })
          : await productsApi.getAll({ limit: 100 });

      setProducts(productResult?.items ?? []);
      if (!selectedProductId && productResult?.items?.length) {
        setSelectedProductId(productResult.items[0]._id);
      }
    } catch (err: any) {
      setError(err?.message || "Unable to load products");
    }
  };

  const loadVariants = async (productId: string) => {
    if (!productId) {
      setVariants([]);
      return;
    }

    try {
      const variantResult = await productsApi.getVariants(productId, {
        limit: 100,
      });
      setVariants(variantResult?.items ?? variantResult ?? []);
    } catch (err: any) {
      setError(err?.message || "Unable to load variants");
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (selectedProductId) {
      loadVariants(selectedProductId);
    }
  }, [selectedProductId]);

  const onVariantImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    setVariantImages(files);
    setVariantImagePreviews(files.map((file) => URL.createObjectURL(file)));
  };

  const createVariant = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!selectedProductId) {
      setError("Select product first for variant");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("sku", variantSku.trim());
      formData.append("price", variantPrice.toString());
      formData.append("stock", variantStock.toString());
      formData.append("color", variantColor.trim());
      formData.append("size", variantSize.trim());
      variantImages.forEach((img) => formData.append("images", img));

      await productsApi.addVariant(selectedProductId, formData);
      setMessage("Variant created successfully");
      setVariantSku("");
      setVariantPrice(0);
      setVariantStock(0);
      setVariantColor("");
      setVariantSize("");
      setVariantImages([]);
      setVariantImagePreviews([]);
      await loadVariants(selectedProductId);
    } catch (err: any) {
      setError(err?.message || "Creating variant failed");
    }
  };

  const deleteVariant = async (variantId: string) => {
    if (!selectedProductId || !variantId) return;
    if (!window.confirm("Delete this variant?")) return;
    try {
      await productsApi.deleteVariant(selectedProductId, variantId);
      setMessage("Variant deleted");
      await loadVariants(selectedProductId);
    } catch (err: any) {
      setError(err?.message || "Deleting variant failed");
    }
  };

  return (
    <div>
      <PageMeta
        title="Variant Management | Uomo Dashboard"
        description="Create and manage variants for selected products"
      />
      <PageBreadcrumb pageTitle="Variant Management" />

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
          <h3 className="mb-4 text-lg font-semibold">Product Details</h3>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                Select Product
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => {
                  setSelectedProductId(e.target.value);
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              >
                <option value="">Choose a product</option>
                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.name} (price {product.price}, stock {product.stock}
                    )
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                Product Title
              </label>
              <input
                type="text"
                readOnly
                value={selectedProduct?.name || ""}
                placeholder="Product title will appear here"
                className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-gray-700 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="mb-4 text-lg font-semibold">Add Variant</h3>
          <form onSubmit={createVariant} className="space-y-3">
            <div className="grid gap-3 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                  SKU
                </label>
                <input
                  type="text"
                  value={variantSku}
                  onChange={(e) => setVariantSku(e.target.value)}
                  placeholder="Variant SKU"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                  Price
                </label>
                <input
                  type="number"
                  value={variantPrice}
                  min={0}
                  placeholder="Variant price"
                  onChange={(e) => setVariantPrice(Number(e.target.value))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                  Stock
                </label>
                <input
                  type="number"
                  value={variantStock}
                  min={0}
                  placeholder="Variant stock"
                  onChange={(e) => setVariantStock(Number(e.target.value))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  required
                />
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                  Color
                </label>
                <input
                  type="text"
                  value={variantColor}
                  onChange={(e) => setVariantColor(e.target.value)}
                  placeholder="Color"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                  Size
                </label>
                <input
                  type="text"
                  value={variantSize}
                  onChange={(e) => setVariantSize(e.target.value)}
                  placeholder="Size"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                Variant Images
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={onVariantImageChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {variantImagePreviews.map((src, idx) => (
                <img
                  key={idx}
                  src={src}
                  alt="Variant preview"
                  className="h-16 w-16 rounded object-cover"
                />
              ))}
            </div>
            <button
              type="submit"
              className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
            >
              Add Variant
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="mb-4 text-lg font-semibold">
            Variant List{" "}
            {selectedProduct?.name ? `- ${selectedProduct.name}` : ""}
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-2 text-left">SKU</th>
                  <th className="px-4 py-2 text-left">Price</th>
                  <th className="px-4 py-2 text-left">Stock</th>
                  <th className="px-4 py-2 text-left">Color</th>
                  <th className="px-4 py-2 text-left">Size</th>
                  <th className="px-4 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {variants.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-3 text-gray-500">
                      No variants found
                    </td>
                  </tr>
                ) : (
                  variants.map((variant) => (
                    <tr key={variant._id}>
                      <td className="px-4 py-2">{variant.sku || "-"}</td>
                      <td className="px-4 py-2">{variant.price ?? "-"}</td>
                      <td className="px-4 py-2">{variant.stock ?? "-"}</td>
                      <td className="px-4 py-2">{variant.color || "-"}</td>
                      <td className="px-4 py-2">{variant.size || "-"}</td>
                      <td className="px-4 py-2">
                        <button
                          onClick={() => deleteVariant(variant._id)}
                          className="rounded px-2 py-1 text-xs text-red-700 ring-1 ring-red-200 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

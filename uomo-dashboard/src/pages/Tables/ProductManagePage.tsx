import { useEffect, useMemo, useRef, useState } from "react";
import JoditEditor from "jodit-react";
import "jodit/es2021/jodit.min.css";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import {
  brandsApi,
  categoriesApi,
  productsApi,
  subcategoriesApi,
} from "../../utils/apiClient";
import { getAuthUser } from "../../utils/auth";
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
};

type Subcategory = {
  _id: string;
  title: string;
  category?: { _id?: string; title?: string } | string;
};

type Brand = {
  _id: string;
  name: string;
};

type Product = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  stock: number;
  category?: string;
  subcategory?: string;
  brand?: string;
  images?: string[];
  isWish?: boolean;
  isActive?: boolean;
};

const initialMessage = "";

export default function ProductManagePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [editingProductId, setEditingProductId] = useState("");
  const [productName, setProductName] = useState("");
  const [productSlug, setProductSlug] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productPrice, setProductPrice] = useState(0);
  const [productStock, setProductStock] = useState(0);
  const [productBrandId, setProductBrandId] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productSubcategory, setProductSubcategory] = useState("");
  const [productIsWish, setProductIsWish] = useState(false);
  const [productImages, setProductImages] = useState<File[]>([]);
  const [productImagePreviews, setProductImagePreviews] = useState<string[]>(
    [],
  );

  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState(initialMessage);
  const [isLoading, setIsLoading] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const editorRef = useRef(null);

  const selectedCategory = useMemo(
    () => categories.find((item) => item.title === productCategory),
    [categories, productCategory],
  );

  const filteredSubcategories = useMemo(() => {
    if (!productCategory) return subcategories;

    return subcategories.filter((subcat) => {
      if (!subcat?.category) return false;

      if (typeof subcat.category === "string") {
        return (
          subcat.category === productCategory ||
          (selectedCategory?._id && subcat.category === selectedCategory._id)
        );
      }

      return (
        subcat.category?.title === productCategory ||
        (selectedCategory?._id && subcat.category?._id === selectedCategory._id)
      );
    });
  }, [subcategories, productCategory, selectedCategory]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [categoryResult, brandResult, subcategoriesResult] =
        await Promise.all([
          categoriesApi.getAll({ limit: 100 }),
          brandsApi.getAll({ limit: 100 }),
          subcategoriesApi.getAll({ limit: 100 }),
        ]);

      const productResult =
        userRole === "merchant"
          ? await productsApi.getMerchantProducts({ limit: 100 })
          : await productsApi.getAll({ limit: 100 });

      setCategories(categoryResult?.items ?? []);
      setSubcategories(subcategoriesResult?.items ?? []);
      setBrands(brandResult?.items ?? []);
      setProducts(productResult?.items ?? []);
    } catch (err: any) {
      setError(err?.message || "Unable to load products");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initUser = async () => {
      try {
        const user = await getAuthUser();
        setUserRole(user?.role ?? null);
      } catch {
        setUserRole(null);
      }
    };

    initUser();
  }, []);

  useEffect(() => {
    if (userRole !== null) {
      loadData();
    }
  }, [userRole]);

  const resetEditForm = () => {
    setEditingProductId("");
    setProductName("");
    setProductSlug("");
    setProductDescription("");
    setProductPrice(0);
    setProductStock(0);
    setProductBrandId("");
    setProductCategory("");
    setProductSubcategory("");
    setProductIsWish(false);
    setProductImages([]);
    setProductImagePreviews([]);
  };

  const startEditProduct = (product: Product) => {
    const selectedBrand = brands.find((brand) => brand.name === product.brand);

    setMessage(initialMessage);
    setError(initialMessage);

    setEditingProductId(product._id);
    setProductName(product.name || "");
    setProductSlug(product.slug || "");
    setProductDescription(product.description || "");
    setProductPrice(product.price || 0);
    setProductStock(product.stock || 0);
    setProductCategory(product.category || "");
    setProductSubcategory(product.subcategory || "");
    setProductBrandId(selectedBrand?._id || "");
    setProductIsWish(Boolean(product.isWish));
    setProductImages([]);
    setProductImagePreviews(product.images || []);
  };

  const onProductImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    setProductImages(files);
    setProductImagePreviews(files.map((file) => URL.createObjectURL(file)));
  };

  const updateProduct = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!editingProductId) {
      setError("Please choose a product to edit");
      return;
    }

    if (!productName.trim()) {
      setError("Product name is required");
      return;
    }

    try {
      setError(initialMessage);
      setMessage(initialMessage);

      const selectedBrand = brands.find(
        (brand) => brand._id === productBrandId,
      );

      const formData = new FormData();
      formData.append("name", productName.trim());
      if (productSlug.trim()) {
        formData.append("slug", productSlug.trim());
      }
      formData.append("description", productDescription);
      formData.append("price", productPrice.toString());
      formData.append("stock", productStock.toString());
      if (productBrandId) {
        formData.append(
          "brand",
          userRole === "merchant" ? selectedBrand?.name || "" : productBrandId,
        );
      }
      if (productCategory) {
        formData.append("category", productCategory);
      }
      if (productSubcategory) {
        formData.append("subcategory", productSubcategory);
      }
      formData.append("isWish", String(productIsWish));

      productImages.forEach((image) => {
        formData.append("images", image);
      });

      const updated =
        userRole === "merchant"
          ? await productsApi.updateMerchantProduct(editingProductId, formData)
          : await productsApi.update(editingProductId, formData);

      setMessage(
        `Product "${updated.name || productName}" updated successfully`,
      );
      resetEditForm();
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Updating product failed");
    }
  };

  const deleteProduct = async (id: string) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      if (userRole === "merchant") {
        await productsApi.deleteMerchantProduct(id);
      } else {
        await productsApi.delete(id);
      }
      setMessage("Product deleted");
      await loadData();
      if (editingProductId === id) {
        resetEditForm();
      }
    } catch (err: any) {
      setError(err?.message || "Deleting product failed");
    }
  };

  return (
    <div>
      <PageMeta
        title="Product List & Manage | Uomo Dashboard"
        description="List, update and delete products"
      />
      <PageBreadcrumb pageTitle="Product List & Manage" />

      <div className="space-y-4">
        {message && (
          <div className="rounded-md bg-green-100 p-3 text-green-800">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-red-100 p-3 text-red-800">{error}</div>
        )}

        {editingProductId && (
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/[0.05] dark:bg-white/[0.03]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Update Product</h3>
              <button
                type="button"
                onClick={resetEditForm}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancel Edit
              </button>
            </div>

            <form onSubmit={updateProduct} className="space-y-3">
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Product name"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={productSlug}
                  onChange={(e) => setProductSlug(e.target.value)}
                  placeholder="Slug (optional)"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="rounded-lg border border-gray-300 p-3">
                <label className="mb-2 block text-xs font-semibold uppercase text-gray-500">
                  Product Description
                </label>
                <JoditEditor
                  ref={editorRef}
                  value={productDescription}
                  onBlur={(newContent) => setProductDescription(newContent)}
                />
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <input
                  type="number"
                  value={productPrice}
                  min={0}
                  onChange={(e) => setProductPrice(Number(e.target.value))}
                  placeholder="Price"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                />
                <input
                  type="number"
                  value={productStock}
                  min={0}
                  onChange={(e) => setProductStock(Number(e.target.value))}
                  placeholder="Stock"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <select
                  value={productCategory}
                  onChange={(e) => {
                    setProductCategory(e.target.value);
                    setProductSubcategory("");
                  }}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                </select>

                <select
                  value={productSubcategory}
                  onChange={(e) => setProductSubcategory(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                >
                  <option value="">Select subcategory</option>
                  {filteredSubcategories.map((c) => (
                    <option key={c._id} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                </select>

                <select
                  value={productBrandId}
                  onChange={(e) => setProductBrandId(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                >
                  <option value="">Select brand</option>
                  {brands.map((brand) => (
                    <option key={brand._id} value={brand._id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2">
                <input
                  id="edit-wish-checkbox"
                  type="checkbox"
                  checked={productIsWish}
                  onChange={(e) => setProductIsWish(e.target.checked)}
                  className="h-4 w-4"
                />
                <label
                  htmlFor="edit-wish-checkbox"
                  className="text-sm text-gray-700"
                >
                  Mark as wishlist product
                </label>
              </div>

              <input
                type="file"
                accept="image/*"
                multiple
                onChange={onProductImageChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              />

              <div className="flex flex-wrap gap-2">
                {productImagePreviews.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt="Preview"
                    className="h-16 w-16 rounded object-cover"
                  />
                ))}
              </div>

              <button
                type="submit"
                className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700"
              >
                Update Product
              </button>
            </form>
          </div>
        )}

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/[0.05] dark:bg-white/[0.03]">
          <h3 className="mb-4 text-lg font-semibold">Product List</h3>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 text-left">
                <TableRow>
                  <TableCell isHeader className="px-4 py-2">
                    Name
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Slug
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Brand
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Category
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Image
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Price
                  </TableCell>
                  <TableCell isHeader className="px-4 py-2">
                    Stock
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
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={9} className="px-4 py-4 text-gray-500">
                      Loading...
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && products.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} className="px-4 py-4 text-gray-500">
                      No products found
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading &&
                  products.map((product) => (
                    <TableRow key={product._id}>
                      <TableCell className="px-4 py-2">
                        {product.name}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {product.slug}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {product.brand || "-"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {product.category || "-"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {product.images && product.images.length > 0 ? (
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="h-8 w-8 rounded object-cover"
                          />
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {product.price}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {product.stock}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        {product.isActive ? "Yes" : "No"}
                      </TableCell>
                      <TableCell className="px-4 py-2">
                        <button
                          onClick={() => startEditProduct(product)}
                          className="mr-2 rounded px-2 py-1 text-xs text-blue-700 ring-1 ring-blue-200 hover:bg-blue-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteProduct(product._id)}
                          className="rounded px-2 py-1 text-xs text-red-700 ring-1 ring-red-200 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}

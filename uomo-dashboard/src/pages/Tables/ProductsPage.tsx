import { useEffect, useMemo, useRef, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import {
  brandsApi,
  categoriesApi,
  productsApi,
  subcategoriesApi,
} from "../../utils/apiClient";
import { getAuthUser } from "../../utils/auth";
import JoditEditor from "jodit-react";
import "jodit/es2021/jodit.min.css";
import { Link } from "react-router";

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

const initialMessage = "";

export default function ProductsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);

  // Product form state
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

  const [brands, setBrands] = useState<Brand[]>([]);
  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState(initialMessage);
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
    try {
      const [categoryResult, brandResult, subcategoriesResult] =
        await Promise.all([
          categoriesApi.getAll({ limit: 100 }),
          brandsApi.getAll({ limit: 100 }),
          subcategoriesApi.getAll({ limit: 100 }),
        ]);

      setCategories(categoryResult?.items ?? []);
      setSubcategories(subcategoriesResult?.items ?? []);
      setBrands(brandResult?.items ?? []);
    } catch (err: any) {
      setError(err?.message || "Unable to load categories/brands");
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

  const clearProductForm = () => {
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

  const onProductImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    setProductImages(files);
    setProductImagePreviews(files.map((file) => URL.createObjectURL(file)));
  };

  const createProduct = async (event: React.FormEvent) => {
    event.preventDefault();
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

      const created =
        userRole === "merchant"
          ? await productsApi.createMerchantProduct(formData)
          : await productsApi.create(formData);

      setMessage(
        `Product "${created.name || productName}" created successfully`,
      );

      clearProductForm();
      await loadData();
    } catch (err: any) {
      setError(err?.message || "Creating product failed");
    }
  };

  return (
    <div>
      <PageMeta
        title="Product & Variant Management | Uomo Dashboard"
        description="Create products via backend API"
      />
      <PageBreadcrumb pageTitle="Product Create" />

      <div className="space-y-4">
        {message && (
          <div className="rounded-md bg-green-100 text-green-800 p-3">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-red-100 text-red-800 p-3">{error}</div>
        )}

        <div className="grid gap-6 lg:grid-cols-1">
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-white/[0.05] dark:bg-white/[0.03]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Create Product</h3>
              <div className="flex items-center gap-2">
                <Link
                  to="/products/manage"
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                >
                  Open Product List
                </Link>
              </div>
            </div>
            <form onSubmit={createProduct} className="space-y-3">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="Enter product name"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                    Slug (Optional)
                  </label>
                  <input
                    type="text"
                    value={productSlug}
                    onChange={(e) => setProductSlug(e.target.value)}
                    placeholder="auto-generated if empty"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-lg border border-gray-300 p-3">
                <label className="mb-2 block text-xs font-semibold uppercase text-gray-500">
                  Product Description (WYSIWYG)
                </label>
                <JoditEditor
                  ref={editorRef}
                  value={productDescription}
                  onBlur={(newContent) => setProductDescription(newContent)}
                />
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                    Price
                  </label>
                  <input
                    type="number"
                    value={productPrice}
                    min={0}
                    onChange={(e) => setProductPrice(Number(e.target.value))}
                    placeholder="Price"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                    Stock
                  </label>
                  <input
                    type="number"
                    value={productStock}
                    min={0}
                    onChange={(e) => setProductStock(Number(e.target.value))}
                    placeholder="Stock"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                    Category
                  </label>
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
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                    Subcategory
                  </label>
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
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                    Brand
                  </label>
                  <select
                    value={productBrandId}
                    onChange={(e) => {
                      setProductBrandId(e.target.value);
                    }}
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
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2">
                <input
                  id="wish-checkbox"
                  type="checkbox"
                  checked={productIsWish}
                  onChange={(e) => setProductIsWish(e.target.checked)}
                  className="h-4 w-4"
                />
                <label
                  htmlFor="wish-checkbox"
                  className="text-sm text-gray-700"
                >
                  Mark as wishlist product
                </label>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-gray-500">
                  Product Images
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={onProductImageChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
                />
              </div>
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
                Add Product
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

import {
  fetchCategories,
  fetchProducts,
  fetchSettings,
} from "@/api/serverFetch";
import { defaultShop, shopVariants } from "@/helper/layoutVariants";
import { findCategory } from "@/lib/product";
import { builtInMetadata, categoryMetadata } from "@/lib/pageMetadata";
import ShopVariantView from "@/views/ShopVariantView";

const first = (value) => (Array.isArray(value) ? value[0] : value) || "";

export const generateMetadata = async ({ searchParams }) => {
  const query = await searchParams;
  const category =
    !Array.isArray(query.category) &&
    findCategory(await fetchCategories(), query.category);
  // A category has a page of its own, which is the one search engines keep
  return category ? categoryMetadata(category) : builtInMetadata("shop")();
};

const Page = async ({ searchParams }) => {
  const { category, search } = await searchParams;
  const [{ appearance }, products] = await Promise.all([
    fetchSettings(),
    // Enough to draw the first screen; the browser then loads the rest
    fetchProducts({
      limit: 24,
      ...(category && { category: first(category) }),
      ...(search && { search: first(search) }),
    }),
  ]);

  return (
    <ShopVariantView
      config={shopVariants[appearance.shopLayout] || defaultShop}
      initialProducts={products}
    />
  );
};

export default Page;

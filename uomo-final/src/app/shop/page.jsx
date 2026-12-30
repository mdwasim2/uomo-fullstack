import {
  fetchCategories,
  fetchProducts,
  fetchSettings,
} from "@/api/serverFetch";
import { defaultShop, shopVariants } from "@/helper/layoutVariants";
import { shopPath } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";
import ShopVariantView from "@/views/ShopVariantView";

const first = (value) => (Array.isArray(value) ? value[0] : value) || "";

export const generateMetadata = async ({ searchParams }) => {
  const query = await searchParams;
  const title = first(query.category);
  // Only whole categories are worth a search result of their own
  const category =
    title && !Array.isArray(query.category)
      ? (await fetchCategories()).find(
          (item) => item.title.toLowerCase() === title.toLowerCase(),
        )
      : null;

  if (!category) {
    return pageMetadata({
      title: "Shop all",
      description: "Browse every product by category, size, color and price.",
      path: "/shop",
    });
  }
  return pageMetadata({
    title: category.seo?.title || category.title,
    description:
      category.seo?.description ||
      category.subtitle ||
      `Shop ${category.title} by size, color and price.`,
    path: shopPath({ category: category.title }),
    image: category.image,
  });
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

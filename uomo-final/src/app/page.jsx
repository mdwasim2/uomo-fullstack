import {
  fetchBanners,
  fetchCategories,
  fetchHomeProducts,
  fetchLimitedEditions,
  fetchSpringCollections,
  fetchTopProducts,
} from "@/api/serverFetch";
import HomeView from "@/views/HomeView";

const Page = async () => {
  const [homeProducts, limitedEditions, banners, springCollections, categories] =
    await Promise.all([
      fetchHomeProducts(),
      fetchLimitedEditions(),
      fetchBanners(),
      fetchSpringCollections(),
      fetchCategories(),
    ]);
  const topProducts = await fetchTopProducts(homeProducts);

  return (
    <HomeView
      homeProducts={homeProducts}
      topProducts={topProducts}
      limitedEditions={limitedEditions}
      categories={Array.isArray(categories) ? categories : undefined}
      banners={Array.isArray(banners) ? banners : undefined}
      springCollections={
        Array.isArray(springCollections) ? springCollections : undefined
      }
    />
  );
};

export default Page;

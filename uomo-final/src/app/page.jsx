import { fetchHome, fetchSettings } from "@/api/serverFetch";
import EmptyState from "@/component/common/EmptyState";
import HomeSections from "@/component/layouts/home/HomeSections";
import { pageMetadata } from "@/lib/pageMetadata";

export const generateMetadata = async () => {
  const { store, seo } = await fetchSettings();
  return pageMetadata({
    title: { absolute: seo.title || store.name },
    description: seo.description,
    path: "/",
  });
};

const Page = async () => {
  const [{ sections, alts }, { store }] = await Promise.all([
    fetchHome(),
    fetchSettings(),
  ]);

  return (
    <div className="pb-12 lg:pb-24">
      {sections[0]?.type !== "hero" && (
        <h1 className="sr-only">{store.name}</h1>
      )}
      {sections.length ? (
        <HomeSections sections={sections} alts={alts} />
      ) : (
        <EmptyState
          title="Browse the store"
          text="See everything we have in one place."
          to="/shop"
          action="Shop all"
        />
      )}
    </div>
  );
};

export default Page;

import { fetchHome, fetchSettings } from "@/api/serverFetch";
import EmptyState from "@/component/common/EmptyState";
import HomeSections from "@/component/layouts/home/HomeSections";

export const metadata = { alternates: { canonical: "/" } };

const Page = async () => {
  const [sections, { store }] = await Promise.all([
    fetchHome(),
    fetchSettings(),
  ]);

  return (
    <div className="pb-12 lg:pb-24">
      {sections[0]?.type !== "hero" && (
        <h1 className="sr-only">{store.name}</h1>
      )}
      {sections.length ? (
        <HomeSections sections={sections} />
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

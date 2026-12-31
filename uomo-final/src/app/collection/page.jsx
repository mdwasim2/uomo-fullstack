import { fetchBuiltInPage, fetchCollectionSections } from "@/api/serverFetch";
import PageHeader from "@/component/common/PageHeader";
import PageSections from "@/component/common/PageSections";
import Container from "@/component/common/Container";
import EmptyState from "@/component/common/EmptyState";
import ProductCarousel from "@/component/common/ProductCarousel";
import { builtInMetadata } from "@/lib/pageMetadata";

export const generateMetadata = builtInMetadata("collection");

const Page = async () => {
  const [all, page] = await Promise.all([
    fetchCollectionSections(),
    fetchBuiltInPage("collection"),
  ]);
  const sections = all.filter((section) => section.products.length > 0);

  return (
    <>
      <Container className="pb-8 pt-10 lg:pb-16 lg:pt-16">
        <PageHeader page={page} slug="collection" className="" />
        {sections.length === 0 && (
          <EmptyState
            title="No collections yet"
            text="Everything we have is in the shop."
            to="/shop"
            action="Shop all"
          />
        )}
        {sections.map((section) => (
          <section key={section._id} className="pt-10 lg:pt-14">
            <div className="flex flex-wrap items-baseline gap-x-4 pb-6">
              <h2 className="head_26_medium text-head">{section.title}</h2>
              {section.isHot && (
                <span className="texts_14_medium text-red">Popular now</span>
              )}
              {section.description && (
                <p className="w-full max-w-[760px] pt-1 texts_16_regular text-second">
                  {section.description}
                </p>
              )}
            </div>
            <ProductCarousel products={section.products} />
          </section>
        ))}
      </Container>
      <PageSections page={page} />
    </>
  );
};

export default Page;

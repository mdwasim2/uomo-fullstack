import Link from "next/link";
import { fetchBuiltInPage, fetchCategoryTree } from "@/api/serverFetch";
import PageHeader from "@/component/common/PageHeader";
import PageSections from "@/component/common/PageSections";
import Container from "@/component/common/Container";
import EmptyState from "@/component/common/EmptyState";
import Images from "@/component/common/Images";
import { categoryPath } from "@/lib/product";
import { builtInMetadata } from "@/lib/pageMetadata";

export const generateMetadata = builtInMetadata("categories");

const Page = async () => {
  const [categories, page] = await Promise.all([
    fetchCategoryTree(),
    fetchBuiltInPage("categories"),
  ]);

  return (
    <>
      <Container className="pb-16 pt-10 lg:pb-24 lg:pt-16">
        <PageHeader page={page} slug="categories" />
        {categories.length === 0 && (
          <EmptyState title="No categories yet" to="/shop" action="Shop all" />
        )}
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-10 sm:gap-x-7.5 lg:grid-cols-3">
          {categories.map((item, index) => (
            <section key={item._id}>
              <Link href={categoryPath(item)} className="group">
                <span className="block aspect-[4/5] overflow-hidden bg-secondbg">
                  <Images
                    imgSrc={item.image}
                    imgAlt={item.imageAlt}
                    priority={index < 2}
                    sizes="(min-width: 1024px) 33vw, 50vw"
                    className="h-full w-full object-cover object-top"
                  />
                </span>
                <h2 className="head_26_medium pt-4 text-head group-hover:text-red">
                  {item.title}
                </h2>
              </Link>
              <ul className="flex flex-wrap gap-x-4">
                {item.children.map((title) => (
                  <li key={title}>
                    <Link
                      href={categoryPath(item, { subcategory: title })}
                      className="block py-1 texts_14_regular text-second hover:text-head"
                    >
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Container>
      <PageSections page={page} />
    </>
  );
};

export default Page;

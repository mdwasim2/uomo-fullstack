import Link from "next/link";
import { fetchCategoryTree } from "@/api/serverFetch";
import Container from "@/component/common/Container";
import EmptyState from "@/component/common/EmptyState";
import Images from "@/component/common/Images";
import { shopPath } from "@/lib/product";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Categories",
  description: "Browse every category in one place.",
  path: "/categories",
});

const Page = async () => {
  const categories = await fetchCategoryTree();

  return (
    <Container className="pb-16 pt-10 lg:pb-24 lg:pt-16">
      <h1 className="head_35_bold pb-8 text-head lg:pb-12">Categories</h1>
      {categories.length === 0 && (
        <EmptyState title="No categories yet" to="/shop" action="Shop all" />
      )}
      <div className="grid grid-cols-2 gap-x-3.5 gap-y-10 sm:gap-x-7.5 lg:grid-cols-3">
        {categories.map((item, index) => (
          <section key={item._id}>
            <Link href={shopPath({ category: item.title })} className="group">
              <span className="block aspect-[4/5] overflow-hidden bg-secondbg">
                <Images
                  imgSrc={item.image}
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
                    href={shopPath({
                      category: item.title,
                      subcategory: title,
                    })}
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
  );
};

export default Page;

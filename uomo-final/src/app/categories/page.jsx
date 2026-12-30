import Link from "next/link";
import { fetchCategories } from "@/api/serverFetch";
import Container from "@/component/common/Container";
import Images from "@/component/common/Images";

export const metadata = {
  title: "Categories | Uomo",
  description: "Browse every Uomo category in one place.",
};

const Page = async () => {
  const result = await fetchCategories();
  const categories = Array.isArray(result) ? result : [];

  return (
    <Container className="mt-[85px] py-12 lg:py-20">
      <h1 className="head_35_bold pb-10 text-head">Categories</h1>
      {categories.length === 0 && (
        <p className="texts_16_regular text-second">
          No categories are available right now.
        </p>
      )}
      <div className="grid gap-7.5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((item) => (
          <Link
            key={item._id}
            href={`/shop?category=${encodeURIComponent(item.title)}`}
            className="group"
          >
            <span className="block aspect-[4/5] overflow-hidden bg-[#f5f5f5]">
              <Images
                imgSrc={item.image}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
            </span>
            <span className="block pt-4 head_26_medium text-head">
              {item.title}
            </span>
          </Link>
        ))}
      </div>
    </Container>
  );
};

export default Page;

import Link from "next/link";
import { fetchBuiltInPage, fetchProducts } from "@/api/serverFetch";
import PageHeader from "@/component/common/PageHeader";
import PageSections from "@/component/common/PageSections";
import Container from "@/component/common/Container";
import EmptyState from "@/component/common/EmptyState";
import Images from "@/component/common/Images";
import UnderlineLink from "@/component/layouts/home/UnderlineLink";
import { formatBDT } from "@/lib/money";
import { productPath } from "@/lib/product";
import { builtInMetadata } from "@/lib/pageMetadata";

export const generateMetadata = builtInMetadata("lookbook");

const Look = ({ product, priority, className }) => (
  <Link
    href={productPath(product)}
    className={`group relative block overflow-hidden bg-secondbg ${className}`}
  >
    <Images
      imgSrc={product.images[1] || product.thumbnail}
      priority={priority}
      sizes="(min-width: 1024px) 50vw, 100vw"
      className="absolute inset-0 h-full w-full object-cover object-top"
    />
    <span className="absolute inset-0 bg-gradient-to-t from-white via-white/50 via-25% to-transparent" />
    <span className="absolute inset-x-6 bottom-6 lg:inset-x-10 lg:bottom-8">
      <span className="block texts_16_regular text-head">
        {formatBDT(product.price)}
      </span>
      <span className="head_26_medium text-head group-hover:text-red">
        {product.title}
      </span>
    </span>
  </Link>
);

const TALL = "aspect-[4/5] lg:aspect-auto lg:row-span-2 lg:row-start-1";
const WIDE = "aspect-[4/3] lg:aspect-auto";
const PLACES = [
  [
    `${TALL} lg:col-start-1`,
    `${WIDE} lg:col-start-2 lg:row-start-1`,
    `${WIDE} lg:col-start-2 lg:row-start-2`,
  ],
  [
    `${TALL} lg:col-start-2`,
    `${WIDE} lg:col-start-1 lg:row-start-1`,
    `${WIDE} lg:col-start-1 lg:row-start-2`,
  ],
];

const Page = async () => {
  const [products, page] = await Promise.all([
    fetchProducts({ limit: 24 }),
    fetchBuiltInPage("lookbook"),
  ]);
  const looks = products.filter((product) => product.thumbnail).slice(0, 9);
  // Rows of three: one tall picture beside two wide ones, sides alternating
  const rows = [];
  for (let start = 0; start < looks.length; start += 3) {
    rows.push(looks.slice(start, start + 3));
  }

  return (
    <>
      <Container className="pb-16 pt-10 lg:pb-24 lg:pt-16">
        <PageHeader page={page} slug="lookbook" />
        {looks.length === 0 && (
          <EmptyState
            title="Nothing to show yet"
            to="/shop"
            action="Shop all"
          />
        )}
        <div className="space-y-4 lg:space-y-7.5">
          {rows.map((row, rowIndex) => (
            <div
              key={row[0].id}
              className="grid gap-4 lg:grid-cols-2 lg:grid-rows-[380px_380px] lg:gap-7.5"
            >
              {row.map((product, index) => (
                <Look
                  key={product.id}
                  product={product}
                  priority={rowIndex === 0 && index === 0}
                  className={PLACES[rowIndex % 2][index]}
                />
              ))}
            </div>
          ))}
        </div>
        {looks.length > 0 && (
          <p className="pt-12 text-center">
            <UnderlineLink to="/collection">View collections</UnderlineLink>
          </p>
        )}
      </Container>
      <PageSections page={page} />
    </>
  );
};

export default Page;

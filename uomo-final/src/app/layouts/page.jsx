import Link from "next/link";
import Container from "@/component/common/Container";
import {
  blogLinks,
  homeLinks,
  productLinks,
  shopLinks,
} from "@/helper/layoutVariants";

export const metadata = {
  title: "All Layouts | Uomo",
  robots: { index: false, follow: true },
};

const groups = [
  ["Home", homeLinks],
  ["Shop", shopLinks],
  ["Product", productLinks],
  ["Blog", blogLinks],
];

const Page = () => (
  <Container className="mt-[85px] py-12 lg:py-20">
    <h1 className="head_35_bold pb-10 text-head">All Layouts</h1>
    <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
      {groups.map(([title, links]) => (
        <section key={title}>
          <h2 className="pb-3 texts_18_medium text-head">{title}</h2>
          <ul>
            {links.map((item) => (
              <li key={item.link}>
                <Link
                  href={item.link}
                  className="block py-1.5 texts_14_regular text-head hover:underline"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  </Container>
);

export default Page;

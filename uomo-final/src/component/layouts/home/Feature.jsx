"use client";

import menImage from "@/assets/images/feaureProducts.png";
import womenImage from "@/assets/images/womencollection.png";
import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import { formatBDT } from "@/lib/money";
import useCategory from "@/store/category";
import UnderlineLink from "./UnderlineLink";

const cards = [
  {
    category: "WOMEN",
    title: "Women’s Wear",
    image: womenImage,
    light: true,
    // Black and white photo tinted by the red behind it
    imageClass: "object-top grayscale mix-blend-multiply",
  },
  {
    category: "MEN",
    title: "Men’s Wear",
    image: menImage,
    imageClass: "object-top scale-[1.02]",
  },
];

const Feature = ({ products = [] }) => {
  const setCategoryItem = useCategory((state) => state.setCategoryItem);

  const startingPrice = (category) => {
    const prices = products
      .filter((item) => item?.category?.toUpperCase?.() === category)
      .map((item) => Number(item.price))
      .filter((price) => price > 0);
    return prices.length ? Math.min(...prices) : null;
  };

  return (
    <section className="mt-12 lg:mt-24">
      <Container>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-7.5">
          {cards.map(({ category, title, image, light, imageClass }) => {
            const price = startingPrice(category);
            const color = light ? "text-white" : "text-head";
            return (
              <div
                key={category}
                className={`relative isolate aspect-[690/398] overflow-hidden ${light ? "bg-red" : "bg-secondbg"}`}
              >
                <Images
                  imgSrc={image}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className={`h-full w-full object-cover ${imageClass}`}
                />
                <div className="absolute bottom-5 left-5 lg:bottom-9 lg:left-10">
                  {price && (
                    <p className={`texts_16_medium ${color}`}>
                      STARTING AT{" "}
                      <span className="block sm:inline">{formatBDT(price)}</span>
                    </p>
                  )}
                  <h3 className={`head_26_medium pb-2 ${color}`}>{title}</h3>
                  <UnderlineLink
                    to="/shop"
                    light={light}
                    onClick={() => setCategoryItem(category)}
                  >
                    Shop now
                  </UnderlineLink>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
};

export default Feature;

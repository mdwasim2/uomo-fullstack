import Images from "@/component/common/Images";
import { categoryPath } from "@/lib/product";
import SectionTitle from "./SectionTitle";
import UnderlineLink from "./UnderlineLink";

const HALF = "(min-width: 1024px) 50vw, 100vw";
const QUARTER = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw";

// Where each of the first four tiles sits in the mosaic
const PLACES = [
  "h-[380px] sm:col-span-2 sm:h-[500px] lg:row-span-2 lg:h-full",
  "h-[230px] sm:col-span-2 sm:h-[285px]",
  "h-[230px] sm:h-[285px]",
  "h-[230px] sm:h-[285px]",
];

const Tile = ({ item, eyebrow, isLarge, className }) => (
  <div className={`relative overflow-hidden bg-slide ${className}`}>
    {item.image && (
      <>
        <Images
          imgSrc={item.image}
          imgAlt={item.imageAlt}
          sizes={isLarge ? HALF : QUARTER}
          className="h-full w-full object-cover"
        />
        {/* Keeps the dark text readable on busy photos */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white via-white/40 via-35% to-transparent" />
      </>
    )}
    <div className="absolute inset-x-5 bottom-5 lg:inset-x-7.5 lg:bottom-6">
      {eyebrow && (
        <p className="texts_14_regular uppercase text-head">{eyebrow}</p>
      )}
      <h3 className="pb-1.5 text-[20px] font-bold uppercase leading-tight text-head lg:text-[26px]">
        {item.title}
      </h3>
      <UnderlineLink to={categoryPath(item)}>
        Shop now<span className="sr-only">: {item.title}</span>
      </UnderlineLink>
    </div>
  </div>
);

const Categories = ({ settings, data }) => {
  const items = data || [];
  if (!items.length) return null;
  const mosaic = items.slice(0, 4);
  const rest = items.slice(4);
  // With two or three tiles, stretch the last one to fill its row
  const place = (index) =>
    mosaic.length === 3 && index === 2
      ? "h-[230px] sm:col-span-2 sm:h-[285px]"
      : PLACES[index];

  return (
    <section className="mt-10 lg:mt-24">
      <div className="mx-auto max-w-[1410px] px-[15px]">
        {settings.title ? (
          <SectionTitle className="pb-5 lg:pb-7">{settings.title}</SectionTitle>
        ) : (
          <h2 className="sr-only">Categories</h2>
        )}
        <div
          className={`grid grid-cols-1 gap-3.75 sm:grid-cols-2 lg:gap-7.5 ${mosaic.length > 2 ? "lg:grid-cols-4 lg:grid-rows-[285px_285px]" : "lg:grid-cols-4"}`}
        >
          {mosaic.map((item, index) => (
            <Tile
              key={item._id}
              item={item}
              eyebrow={settings.eyebrow}
              isLarge={index < 2 || mosaic.length === 3}
              className={
                mosaic.length > 2
                  ? place(index)
                  : `h-[380px] sm:h-[500px] ${mosaic.length === 1 ? "sm:col-span-2 lg:col-span-4" : "lg:col-span-2"}`
              }
            />
          ))}
        </div>
        {rest.length > 0 && (
          <div className="mt-3.75 grid grid-cols-1 gap-3.75 sm:grid-cols-2 lg:mt-7.5 lg:grid-cols-4 lg:gap-7.5">
            {rest.map((item) => (
              <Tile
                key={item._id}
                item={item}
                eyebrow={settings.eyebrow}
                className={PLACES[3]}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Categories;

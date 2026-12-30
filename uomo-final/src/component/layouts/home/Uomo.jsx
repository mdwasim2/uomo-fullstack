import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import { Link } from "react-router-dom";

const MAX_PHOTOS = 12;

// Square photo wall. Products already in the grid above go last.
const Uomo = ({ products = [] }) => {
  const photos = [...products].reverse().filter((item) => item?.thumbnail);
  // Whole rows only: six per row on desktop, three on mobile
  const count =
    photos.length >= 6
      ? Math.min(MAX_PHOTOS, photos.length - (photos.length % 6))
      : photos.length;

  if (!count) return null;

  return (
    <section className="mt-10 lg:mt-14">
      <Container>
        <h2 className="head_35_regular text-center font-medium! text-head">
          @UOMO
        </h2>
        <div className="mt-5 grid grid-cols-3 gap-1.5 lg:mt-7 lg:grid-cols-6">
          {photos.slice(0, count).map((item) => (
            <Link
              key={item.id}
              to={`/shop-single/${item.slug || item.id}`}
              className="group block aspect-square overflow-hidden bg-secondbg"
            >
              <Images
                imgSrc={item.thumbnail}
                imgAlt={item.title}
                sizes="(min-width: 1024px) 17vw, 33vw"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default Uomo;

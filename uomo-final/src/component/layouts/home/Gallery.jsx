import { Link } from "react-router-dom";
import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import { normalizeProduct, productPath } from "@/lib/product";
import SectionTitle from "./SectionTitle";

// Square photo wall of products
const Gallery = ({ settings, data }) => {
  const photos = (data || []).map(normalizeProduct).filter((p) => p.thumbnail);
  // Whole rows only: six per row on desktop, three on mobile
  const count =
    photos.length >= 6 ? photos.length - (photos.length % 6) : photos.length;
  if (!count) return null;

  return (
    <section className="mt-12 lg:mt-24">
      <Container>
        <SectionTitle className="pb-5 lg:pb-7">{settings.title}</SectionTitle>
        <div className="grid grid-cols-3 gap-1.5 lg:grid-cols-6">
          {photos.slice(0, count).map((item) => (
            <Link
              key={item.id}
              to={productPath(item)}
              className="block aspect-square overflow-hidden bg-secondbg"
            >
              <Images
                imgSrc={item.images[1] || item.thumbnail}
                imgAlt={item.title}
                sizes="(min-width: 1024px) 17vw, 33vw"
                className="h-full w-full object-cover object-top transition-opacity duration-200 hover:opacity-80"
              />
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default Gallery;

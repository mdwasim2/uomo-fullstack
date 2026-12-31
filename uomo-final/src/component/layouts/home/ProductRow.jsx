import Container from "@/component/common/Container";
import Product from "@/component/common/Product";
import ProductCarousel from "@/component/common/ProductCarousel";
import { normalizeProduct } from "@/lib/product";
import SectionTitle from "./SectionTitle";
import UnderlineLink from "./UnderlineLink";

const ProductRow = ({ settings, data }) => {
  const products = (data || []).map(normalizeProduct);
  if (!products.length) return null;

  return (
    <section className="mt-12 lg:mt-24">
      <Container>
        <SectionTitle className="pb-5 lg:pb-7">{settings.title}</SectionTitle>
        {settings.layout === "carousel" ? (
          <ProductCarousel products={products} />
        ) : (
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 md:grid-cols-3 md:gap-x-7.5 lg:grid-cols-4">
            {products.map((product) => (
              <Product key={product.id} product={product} />
            ))}
          </div>
        )}
        {settings.buttonLabel && (
          <div className="mt-8 text-center lg:mt-10">
            <UnderlineLink to={settings.buttonUrl}>
              {settings.buttonLabel}
            </UnderlineLink>
          </div>
        )}
      </Container>
    </section>
  );
};

export default ProductRow;

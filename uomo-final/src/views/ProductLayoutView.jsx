"use client";

import Container from "@/component/common/Container";
import ProductDetails from "@/component/shopMain/shopSingle/ProductDetails";
import ShopSingleSkeleton from "@/component/shopMain/shopSingle/ShopSingleSkeleton";
import useAllProduct from "@/coustomHook/useAllProduct";

// Shows a layout using the catalogue's product with the most images
const ProductLayoutView = ({ layout }) => {
  const { data: products = [], isLoading } = useAllProduct();
  if (isLoading) return <ShopSingleSkeleton />;

  const [product] = [...products].sort(
    (a, b) => b.images.length - a.images.length,
  );
  if (!product) {
    return (
      <Container className="mt-[85px] py-24 text-center">
        <p className="texts_16_regular text-second">
          Add a product in the dashboard to preview this layout.
        </p>
      </Container>
    );
  }
  return <ProductDetails product={product} layout={layout} />;
};

export default ProductLayoutView;

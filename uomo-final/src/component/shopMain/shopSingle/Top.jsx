"use client";

import { useState } from "react";
import { FiShare2 } from "react-icons/fi";
import { Link } from "react-router-dom";
import Breadcrumbs from "@/component/common/Breadcrumbs";
import Container from "@/component/common/Container";
import Price from "@/component/common/Price";
import QuantityInput from "@/component/common/QuantityInput";
import VariantPicker from "@/component/common/VariantPicker";
import WishlistButton from "@/component/common/WishlistButton";
import Stars from "@/component/reviews/Stars";
import useVariantSelection from "@/coustomHook/useVariantSelection";
import { formatBDT } from "@/lib/money";
import {
  categoryPath,
  findCategory,
  salePercent,
  shopPath,
  stockOf,
  toCartItem,
} from "@/lib/product";
import {
  useCategoryTree,
  usePublishedPages,
  useSettings,
} from "@/lib/settingsContext";
import useCartStore from "@/store/cartSlice";
import { toast } from "@/store/toast";
import useUiStore from "@/store/ui";
import { ProductAccordion } from "./ProductInfo";
import ProductGallery from "./ProductGallery";

const LOW_STOCK = 5;

const share = async (title) => {
  try {
    if (navigator.share) {
      await navigator.share({ title, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast("Link copied");
    }
  } catch (error) {
    // Closing the share sheet is not a problem worth reporting
    if (error.name !== "AbortError") {
      toast("The link could not be copied", "error");
    }
  }
};

const DeliveryNote = () => {
  const { delivery, checkout } = useSettings();
  const pages = usePublishedPages();
  const link = (pattern) => pages.find(({ slug }) => pattern.test(slug));
  const shipping = link(/shipping|delivery/);
  const returns = link(/return|refund/);
  if (delivery.insideDhakaAmount === undefined) return null;

  const cost = (label, amount) =>
    `${label} ${amount > 0 ? formatBDT(amount) : "free"}`;

  return (
    <div className="border-y border-footer py-5 texts_14_regular text-head">
      <p>
        Delivery: {cost(delivery.insideDhakaLabel, delivery.insideDhakaAmount)},{" "}
        {cost(delivery.outsideDhakaLabel, delivery.outsideDhakaAmount)}
      </p>
      {delivery.freeShippingThreshold > 0 && (
        <p>Free on orders over {formatBDT(delivery.freeShippingThreshold)}</p>
      )}
      {checkout.returnsEnabled && (
        <p>Returns within {checkout.returnWindowDays} days of delivery</p>
      )}
      {(shipping || returns) && (
        <p className="flex gap-4 pt-1">
          {[shipping, returns].filter(Boolean).map(({ slug, title }) => (
            <Link
              key={slug}
              to={`/${slug}`}
              className="text-second underline underline-offset-4 hover:text-head"
            >
              {title}
            </Link>
          ))}
        </p>
      )}
    </div>
  );
};

const Top = ({ product, layout }) => {
  const selection = useVariantSelection(product);
  const { variant } = selection;
  const category = findCategory(useCategoryTree(), product.category);
  const [wanted, setWanted] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const addToCart = useCartStore((state) => state.addToCart);
  const openCart = useUiStore((state) => state.openCart);
  const sizeGuide = usePublishedPages().find(({ slug }) => /size/.test(slug));

  const stock = stockOf(product, variant);
  const quantity = Math.max(1, Math.min(wanted, stock));
  const sale = salePercent(product, variant);
  const sku = variant?.sku || product.sku;
  const isWide = ["wide", "carousel"].includes(layout.gallery);

  const handleAdd = async () => {
    setIsAdding(true);
    const isAdded = await addToCart(toCartItem(product, variant, quantity));
    setIsAdding(false);
    if (isAdded) {
      setWanted(1);
      openCart();
    }
  };

  return (
    <section
      className={`pb-10 pt-5 lg:pb-16 lg:pt-8 ${layout.tinted ? "bg-[#f6f3ef]" : ""}`}
    >
      <Container>
        <div className="pb-5 lg:pb-8">
          <Breadcrumbs
            items={[
              ["Shop", "/shop"],
              ...(product.category
                ? [
                    [
                      product.category,
                      category
                        ? categoryPath(category)
                        : shopPath({ category: product.category }),
                    ],
                  ]
                : []),
              [product.title],
            ]}
          />
        </div>
        <div
          className={`flex flex-col gap-8 xl:gap-16 ${layout.stacked ? "" : layout.reverse ? "lg:flex-row-reverse" : "lg:flex-row"}`}
        >
          <div className={`min-w-0 ${isWide ? "" : "lg:w-[55%] lg:shrink-0"}`}>
            <ProductGallery
              images={variant?.images?.length ? variant.images : product.images}
              title={product.title}
              mode={layout.gallery}
            />
          </div>

          <div
            className={`min-w-0 flex-1 ${layout.sticky ? "lg:sticky lg:top-[108px] lg:self-start" : ""} ${layout.stacked ? "mx-auto w-full max-w-[720px]" : ""}`}
          >
            {product.brand && (
              <Link
                to={shopPath({ brand: product.brand })}
                className="texts_14_regular text-second hover:text-head"
              >
                {product.brand}
              </Link>
            )}
            <h1 className="text-[clamp(24px,2.2vw,32px)] font-medium leading-tight text-head">
              {product.title}
            </h1>
            {product.reviewCount > 0 && (
              <p className="flex items-center gap-2 pt-2 texts_14_regular text-second">
                <Stars value={product.rating} />
                {product.rating.toFixed(1)} from {product.reviewCount}{" "}
                {product.reviewCount === 1 ? "review" : "reviews"}
              </p>
            )}
            <div className="flex items-center gap-3 pt-3">
              <Price product={product} variant={variant} large />
              {sale > 0 && (
                <span className="bg-red px-2 texts_13_regular text-white">
                  −{sale}%
                </span>
              )}
            </div>

            <div className="space-y-6 py-6 lg:py-8">
              <VariantPicker
                selection={selection}
                sizeAction={
                  sizeGuide && (
                    <Link
                      to={`/${sizeGuide.slug}`}
                      target="_blank"
                      className="texts_14_regular text-second underline underline-offset-4 hover:text-head"
                    >
                      {sizeGuide.title}
                    </Link>
                  )
                }
              />
              <p
                role="status"
                className={`texts_14_regular ${stock < 1 ? "text-red" : "text-second"}`}
              >
                {stock < 1
                  ? "Sold out"
                  : stock <= LOW_STOCK
                    ? `Only ${stock} left`
                    : "In stock"}
              </p>
              <div className="flex gap-3">
                <QuantityInput
                  large
                  value={quantity}
                  max={Number.isFinite(stock) ? Math.max(stock, 1) : undefined}
                  label={product.title}
                  onChange={setWanted}
                />
                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={stock < 1 || isAdding}
                  className="btn flex-1 sm:max-w-[320px]"
                >
                  {stock < 1 ? "Sold out" : "Add to cart"}
                </button>
              </div>
              <div className="flex flex-wrap gap-x-8 gap-y-2 texts_14_medium">
                <WishlistButton product={product} withLabel className="h-10" />
                <button
                  type="button"
                  onClick={() => share(product.title)}
                  className="flex h-10 items-center gap-2 text-head hover:text-red"
                >
                  <FiShare2 size={18} /> Share
                </button>
              </div>
            </div>

            <DeliveryNote />

            <dl className="space-y-1 pt-5 texts_14_regular text-head">
              {sku && (
                <div className="flex gap-2">
                  <dt className="text-second">SKU</dt>
                  <dd>{sku}</dd>
                </div>
              )}
              {product.tags.length > 0 && (
                <div className="flex gap-2">
                  <dt className="text-second">Tags</dt>
                  <dd className="flex flex-wrap gap-x-2">
                    {product.tags.map((tag) => (
                      <Link
                        key={tag}
                        to={shopPath({ search: tag })}
                        className="underline underline-offset-4 hover:text-red"
                      >
                        {tag}
                      </Link>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
            {layout.details === "inline" && (
              <div className="pt-8">
                <ProductAccordion product={product} />
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
};

export default Top;

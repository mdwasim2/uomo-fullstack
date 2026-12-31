import { formatBDT } from "@/lib/money";
import { priceOf, salePercent } from "@/lib/product";

/** The price, with the old one struck through when the product is reduced. */
const Price = ({ product, variant, large }) => {
  const isReduced = salePercent(product, variant) > 0;

  return (
    <span
      className={`block tabular-nums ${large ? "head_26_medium" : "texts_16_regular"}`}
    >
      {isReduced && (
        <s className="mr-2 font-normal text-second">
          <span className="sr-only">Was </span>
          {formatBDT(product.compareAtPrice)}
        </s>
      )}
      <span className={isReduced ? "text-red" : "text-head"}>
        {isReduced && <span className="sr-only">Now </span>}
        {formatBDT(priceOf(product, variant))}
      </span>
    </span>
  );
};

export default Price;

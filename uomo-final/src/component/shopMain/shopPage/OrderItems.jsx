import Images from "@/component/common/Images";
import { formatBDT } from "@/lib/money";

/** Lines of a placed order, from the order itself or from order tracking. */
const OrderItems = ({ items }) => (
  <ul className="divide-y divide-footer border-y border-footer">
    {items.map((item, index) => (
      <li key={item._id || index} className="flex gap-4 py-4">
        {item.image && (
          <Images
            imgSrc={item.image}
            sizes="56px"
            className="h-[70px] w-[56px] shrink-0 bg-secondbg object-cover object-top"
          />
        )}
        <div className="min-w-0 flex-1 texts_16_regular text-head">
          <p>{item.productName || item.name}</p>
          <p className="texts_14_regular text-second">
            {[item.color, item.size, `Qty ${item.quantity}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <p className="tabular-nums texts_16_medium text-head">
          {formatBDT(item.price * item.quantity)}
        </p>
      </li>
    ))}
  </ul>
);

export default OrderItems;

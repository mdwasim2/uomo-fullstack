import { Link } from "react-router-dom";
import Images from "@/component/common/Images";
import { formatDate } from "@/lib/date";
import { formatBDT } from "@/lib/money";
import { orderNumber, statusLabel } from "@/lib/orders";

const OrderRow = ({ order }) => {
  const count = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const [first] = order.items;

  return (
    <Link
      to={`/dashboard/order/${order._id}`}
      className="group flex items-center gap-4 border-b border-footer py-4 sm:gap-6"
    >
      <Images
        imgSrc={first?.image || first?.product?.images?.[0]}
        sizes="56px"
        className="h-[70px] w-[56px] shrink-0 bg-secondbg object-cover object-top"
      />
      <span className="min-w-0 flex-1">
        <span className="block texts_16_medium text-head group-hover:text-red">
          Order {orderNumber(order)}
        </span>
        <span className="block texts_14_regular text-second">
          {formatDate(order.createdAt)} · {count}{" "}
          {count === 1 ? "item" : "items"}
        </span>
      </span>
      <span className="text-right">
        <span className="block tabular-nums texts_16_medium text-head">
          {formatBDT(order.total)}
        </span>
        <span className="block texts_14_regular text-second">
          {statusLabel(order.status)}
        </span>
      </span>
    </Link>
  );
};

export default OrderRow;

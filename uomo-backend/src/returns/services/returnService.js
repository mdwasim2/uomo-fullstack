const ReturnRequest = require("../../models/returnRequestModel");
const Order = require("../../models/orderModel");
const httpError = require("../../utils/httpError");
const orderService = require("../../orders/services/orderService");
const stockService = require("../../inventory/services/stockService");
const settingsService = require("../../cms/services/settingsService");
const { notify } = require("../../notifications/services/notificationService");

const NEXT_STATUSES = {
  requested: ["approved", "rejected"],
  approved: ["received", "rejected"],
  received: ["refunded"],
  rejected: [],
  refunded: [],
};

const deliveredAt = (order) =>
  [...(order.timeline || [])]
    .reverse()
    .find((item) => item.event === "Marked as delivered")?.createdAt ||
  order.updatedAt;

const requestReturn = async (user, { orderId, items, reason, details }) => {
  const { checkout } = await settingsService.getSettings();
  if (!checkout.returnsEnabled) {
    throw httpError(
      400,
      "Online returns are not available. Please contact us.",
    );
  }
  const order = await orderService.getOrderById(orderId);
  if (!order || String(order.user?._id) !== String(user.id)) {
    throw httpError(404, "Order not found");
  }
  if (order.status !== "delivered") {
    throw httpError(400, "You can return an order after it is delivered");
  }
  const deadline = new Date(deliveredAt(order));
  deadline.setDate(deadline.getDate() + checkout.returnWindowDays);
  if (deadline < new Date()) {
    throw httpError(
      400,
      `The ${checkout.returnWindowDays}-day return period for this order has ended`,
    );
  }

  const previous = await ReturnRequest.find({
    order: orderId,
    status: { $ne: "rejected" },
  }).lean();
  const lines = items.map(({ orderItem, quantity }) => {
    const bought = order.items.find((item) => String(item._id) === orderItem);
    if (!bought) throw httpError(400, "Choose items from this order");
    const already = previous
      .flatMap((item) => item.items)
      .filter((item) => String(item.orderItem) === orderItem)
      .reduce((sum, item) => sum + item.quantity, 0);
    if (quantity > bought.quantity - already) {
      throw httpError(
        400,
        `${bought.productName} cannot be returned in that quantity`,
      );
    }
    return {
      orderItem,
      productName: bought.productName,
      quantity,
      price: bought.price,
    };
  });

  // A coupon lowered what was paid, so it lowers the suggested refund too
  const gross = lines.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const share = order.subtotal ? gross / order.subtotal : 1;
  const created = await ReturnRequest.create({
    order: orderId,
    user: user.id,
    items: lines,
    reason,
    details,
    refundAmount: Math.max(
      0,
      Math.round((gross - (order.discount || 0) * share) * 100) / 100,
    ),
  });

  await notify({
    type: "return",
    title: `Return requested for ${orderService.orderNumber(order)}`,
    body: lines
      .map((item) => `${item.quantity} x ${item.productName}`)
      .join(", "),
    link: `/returns?open=${created._id}`,
    permission: "orders.manage",
  });
  return created;
};

const listReturns = async (filter, { page, limit, skip, sort }) => {
  const [items, total] = await Promise.all([
    ReturnRequest.find(filter)
      .populate("user", "name email phone")
      .populate(
        "order",
        "total status paymentStatus paymentMethod createdAt billingAddress",
      )
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    ReturnRequest.countDocuments(filter),
  ]);
  return {
    items: items.map((item) => ({
      ...item,
      nextStatuses: NEXT_STATUSES[item.status],
    })),
    total,
    page,
    limit,
  };
};

const updateReturn = async (
  id,
  { status, response, refundAmount, restock },
  actor,
) => {
  const request = await ReturnRequest.findById(id).lean();
  if (!request) throw httpError(404, "Return not found");
  const set = {};
  if (response !== undefined) set.response = response;
  if (refundAmount !== undefined && request.status !== "refunded") {
    set.refundAmount = refundAmount;
  }

  if (status && status !== request.status) {
    if (!NEXT_STATUSES[request.status].includes(status)) {
      throw httpError(
        400,
        `A return that is ${request.status} cannot be changed to ${status}`,
      );
    }
    set.status = status;
  }

  // Refund first: if the order rejects it, the return stays as it was
  if (set.status === "refunded") {
    await orderService.recordRefund(
      request.order,
      set.refundAmount ?? request.refundAmount,
      actor,
      "return",
    );
  }

  const updated = await ReturnRequest.findOneAndUpdate(
    { _id: id, status: request.status },
    {
      $set: {
        ...set,
        ...(set.status === "received" && restock ? { restocked: true } : {}),
      },
    },
    { returnDocument: "after" },
  ).lean();
  if (!updated) throw httpError(409, "Someone else just changed this return");

  if (set.status === "received") {
    const order = await Order.findById(request.order).lean();
    if (restock) {
      const lines = request.items
        .map((item) => {
          const bought = order.items.find(
            (line) => String(line._id) === String(item.orderItem),
          );
          return bought && { ...bought, quantity: item.quantity };
        })
        .filter(Boolean);
      await stockService.restoreLines(lines, {
        orderId: order._id,
        userId: actor.id,
        reason: "return",
      });
    }
    // The whole order is "returned" only when every item came back
    const received = await ReturnRequest.find({
      order: order._id,
      status: { $in: ["received", "refunded"] },
    }).lean();
    const count = (items) =>
      items.reduce((sum, item) => sum + item.quantity, 0);
    if (count(received.flatMap((item) => item.items)) >= count(order.items)) {
      await orderService.updateOrder(order._id, { status: "returned" }, actor);
    }
  }
  return { ...updated, nextStatuses: NEXT_STATUSES[updated.status] };
};

module.exports = { requestReturn, listReturns, updateReturn };

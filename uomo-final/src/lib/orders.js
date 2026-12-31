export const orderNumber = (order) =>
  String(order?._id || order?.id || "")
    .slice(-8)
    .toUpperCase();

const STATUS = {
  pending: "Received",
  paid: "Paid",
  processing: "Being prepared",
  shipped: "On its way",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
};

const PAYMENT = {
  pending: "Not paid yet",
  paid: "Paid",
  failed: "Payment failed",
  partially_refunded: "Partly refunded",
  refunded: "Refunded",
};

export const statusLabel = (status) => STATUS[status] || status;
export const paymentLabel = (status) => PAYMENT[status] || status;

export const RETURN_REASONS = {
  wrong_size: "Wrong size",
  damaged: "Damaged",
  not_as_described: "Not as described",
  wrong_item: "Wrong item sent",
  changed_mind: "Changed my mind",
  other: "Something else",
};

export const RETURN_STATUS = {
  requested: "Waiting for a reply",
  approved: "Approved, please send it back",
  rejected: "Declined",
  received: "Received by us",
  refunded: "Refunded",
};

const Order = require("../../models/orderModel");

const listOrders = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .populate("items.product", "name price")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

const getOrderById = async (id) =>
  Order.findById(id)
    .populate("user", "name email")
    .populate("items.product", "name price")
    .lean();

const createOrder = async (payload) => Order.create(payload);

const updateOrder = async (id, payload) =>
  Order.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).lean();

const findOrderForTracking = async (orderId, email) => {
  const escaped = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const emailMatch = new RegExp(`^${escaped}$`, "i");

  const orders = await Order.find({
    $or: [
      { "billingAddress.email": emailMatch },
      { "guestCustomer.email": emailMatch },
    ],
  })
    .populate("items.product", "name")
    .sort("-createdAt")
    .lean();

  return orders.find((order) => String(order._id).endsWith(orderId)) || null;
};

module.exports = {
  listOrders,
  getOrderById,
  createOrder,
  updateOrder,
  findOrderForTracking,
};

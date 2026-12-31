const mongoose = require("mongoose");
const User = require("../../models/userModel");
const Order = require("../../models/orderModel");
const Review = require("../../models/reviewModel");
const httpError = require("../../utils/httpError");
const { contains } = require("../../utils/query");

const FIELDS =
  "name email phone isActive createdAt billingAddress shippingAddress adminNote profileImage";

const SORTS = {
  "-spent": { spent: -1, _id: 1 },
  "-orders": { orders: -1, _id: 1 },
  name: { name: 1, _id: 1 },
  createdAt: { createdAt: 1 },
};

const orderTotals = {
  $lookup: {
    from: "orders",
    let: { id: "$_id" },
    pipeline: [
      {
        $match: {
          $expr: { $eq: ["$user", "$$id"] },
          status: { $ne: "cancelled" },
        },
      },
      {
        $group: {
          _id: null,
          orders: { $sum: 1 },
          spent: {
            $sum: {
              $subtract: ["$total", { $ifNull: ["$refundedAmount", 0] }],
            },
          },
          lastOrderAt: { $max: "$createdAt" },
        },
      },
    ],
    as: "totals",
  },
};

const flattenTotals = {
  $addFields: {
    orders: { $ifNull: [{ $first: "$totals.orders" }, 0] },
    spent: { $ifNull: [{ $first: "$totals.spent" }, 0] },
    lastOrderAt: { $first: "$totals.lastOrderAt" },
  },
};

const project = {
  $project: Object.fromEntries(
    [
      "name",
      "email",
      "phone",
      "isActive",
      "createdAt",
      "orders",
      "spent",
      "lastOrderAt",
      "billingAddress.city",
      "billingAddress.state",
    ].map((key) => [key, 1]),
  ),
};

const listCustomers = async (
  { search, status },
  { page, limit, skip, sort },
) => {
  const match = { role: "user" };
  if (status === "blocked") match.isActive = false;
  if (status === "active") match.isActive = { $ne: false };
  if (search) {
    match.$or = ["name", "email", "phone"].map((key) => ({
      [key]: contains(search),
    }));
  }
  const byTotals = ["-spent", "-orders"].includes(sort);
  const order = SORTS[sort] || { createdAt: -1, _id: 1 };
  const window = [{ $sort: order }, { $skip: skip }, { $limit: limit }];

  const [items, total] = await Promise.all([
    User.aggregate(
      byTotals
        ? [{ $match: match }, orderTotals, flattenTotals, ...window, project]
        : // Only the visible page needs its orders added up
          [{ $match: match }, ...window, orderTotals, flattenTotals, project],
    ),
    User.countDocuments(match),
  ]);
  return { items, total, page, limit };
};

const getCustomer = async (id) => {
  const customer = await User.findOne({ _id: id, role: "user" })
    .select(FIELDS)
    .lean();
  if (!customer) throw httpError(404, "Customer not found");
  const [orders, reviews, [totals]] = await Promise.all([
    Order.find({ user: id })
      .select("total status paymentStatus createdAt items.quantity")
      .sort("-createdAt")
      .limit(20)
      .lean(),
    Review.countDocuments({ user: id }),
    User.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(String(id)) } },
      orderTotals,
      flattenTotals,
      { $project: { orders: 1, spent: 1, lastOrderAt: 1 } },
    ]),
  ]);
  return {
    ...customer,
    totals: {
      orders: totals.orders,
      spent: totals.spent,
      average: totals.orders ? totals.spent / totals.orders : 0,
      lastOrderAt: totals.lastOrderAt || null,
      reviews,
    },
    recentOrders: orders,
  };
};

const saveNote = async (id, adminNote) => {
  const updated = await User.findOneAndUpdate(
    { _id: id, role: "user" },
    { adminNote },
    { returnDocument: "after" },
  );
  if (!updated) throw httpError(404, "Customer not found");
  return getCustomer(id);
};

module.exports = { listCustomers, getCustomer, saveNote };

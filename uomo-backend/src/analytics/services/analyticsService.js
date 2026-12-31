const Order = require("../../models/orderModel");
const User = require("../../models/userModel");
const Product = require("../../models/productModel");
const ReturnRequest = require("../../models/returnRequestModel");
const ContactMessage = require("../../models/contactMessageModel");
const Review = require("../../models/reviewModel");
const { UTC_OFFSET, parseDateRange } = require("../../utils/query");
const { hasPermission } = require("../../utils/permissions");
const {
  stockRowStages,
  LEVELS,
} = require("../../inventory/services/inventoryService");

const DAY = 24 * 60 * 60 * 1000;
const net = { $subtract: ["$total", { $ifNull: ["$refundedAmount", 0] }] };

/** The requested days, or the last 30, with the same number of days before. */
const resolvePeriods = (query) => {
  const offset =
    (Number(UTC_OFFSET.slice(1, 3)) * 60 + Number(UTC_OFFSET.slice(4))) *
    60000 *
    (UTC_OFFSET[0] === "-" ? -1 : 1);
  const toDay = (date) =>
    new Date(date.getTime() + offset).toISOString().slice(0, 10);
  const now = new Date();
  const range = parseDateRange(query) || {};
  const end = range.$lte || parseDateRange({ to: toDay(now) }).$lte;
  const start =
    range.$gte && range.$gte < end
      ? range.$gte
      : new Date(end.getTime() + 1 - 30 * DAY);
  const length = end.getTime() + 1 - start.getTime();
  return {
    current: { $gte: start, $lte: end },
    previous: {
      $gte: new Date(start.getTime() - length),
      $lte: new Date(start.getTime() - 1),
    },
    days: Math.round(length / DAY),
    from: toDay(start),
    to: toDay(end),
  };
};

const totalsFor = async (createdAt) => {
  const [[sales], customers] = await Promise.all([
    Order.aggregate([
      { $match: { createdAt, status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: null,
          revenue: { $sum: net },
          orders: { $sum: 1 },
          units: { $sum: { $sum: "$items.quantity" } },
        },
      },
    ]),
    User.countDocuments({ role: "user", createdAt }),
  ]);
  const { revenue = 0, orders = 0, units = 0 } = sales || {};
  return {
    revenue,
    orders,
    units,
    averageOrder: orders ? revenue / orders : 0,
    newCustomers: customers,
  };
};

/** One point per day, or per month for long ranges, including empty ones. */
const seriesFor = async ({ current, days, from, to }) => {
  const monthly = days > 92;
  const rows = await Order.aggregate([
    { $match: { createdAt: current, status: { $ne: "cancelled" } } },
    {
      $group: {
        _id: {
          $dateToString: {
            date: "$createdAt",
            format: monthly ? "%Y-%m" : "%Y-%m-%d",
            timezone: UTC_OFFSET,
          },
        },
        revenue: { $sum: net },
        orders: { $sum: 1 },
      },
    },
  ]);
  const byKey = new Map(rows.map((row) => [row._id, row]));
  const keys = [];
  if (monthly) {
    let [year, month] = from.split("-").map(Number);
    const last = to.slice(0, 7);
    for (let key = from.slice(0, 7); key <= last;) {
      keys.push(key);
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
      key = `${year}-${String(month).padStart(2, "0")}`;
    }
  } else {
    for (let time = Date.parse(from); time <= Date.parse(to); time += DAY) {
      keys.push(new Date(time).toISOString().slice(0, 10));
    }
  }
  return {
    interval: monthly ? "month" : "day",
    points: keys.map((key) => ({
      date: key,
      revenue: byKey.get(key)?.revenue || 0,
      orders: byKey.get(key)?.orders || 0,
    })),
  };
};

const topProducts = (createdAt, limit) =>
  Order.aggregate([
    { $match: { createdAt, status: { $nin: ["cancelled", "returned"] } } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        name: { $last: "$items.productName" },
        units: { $sum: "$items.quantity" },
        revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
      },
    },
    { $sort: { revenue: -1, _id: 1 } },
    { $limit: limit },
    {
      $lookup: {
        from: "products",
        localField: "_id",
        foreignField: "_id",
        as: "product",
      },
    },
    {
      $project: {
        units: 1,
        revenue: 1,
        name: { $ifNull: [{ $first: "$product.name" }, "$name"] },
        category: { $first: "$product.category" },
        image: { $first: { $first: "$product.images" } },
        exists: { $gt: [{ $size: "$product" }, 0] },
      },
    },
  ]);

const breakdown = (createdAt, field) =>
  Order.aggregate([
    { $match: { createdAt, status: { $ne: "cancelled" } } },
    {
      $group: { _id: `$${field}`, orders: { $sum: 1 }, revenue: { $sum: net } },
    },
    { $sort: { revenue: -1 } },
    { $limit: 10 },
  ]);

const categorySales = (createdAt) =>
  Order.aggregate([
    { $match: { createdAt, status: { $nin: ["cancelled", "returned"] } } },
    { $unwind: "$items" },
    {
      $lookup: {
        from: "products",
        localField: "items.product",
        foreignField: "_id",
        as: "product",
      },
    },
    {
      $group: {
        _id: { $ifNull: [{ $first: "$product.category" }, "Uncategorised"] },
        units: { $sum: "$items.quantity" },
        revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: 8 },
  ]);

const getReport = async (query) => {
  const periods = resolvePeriods(query);
  const { current, previous } = periods;
  const [
    totals,
    previousTotals,
    series,
    products,
    categories,
    districts,
    methods,
    statuses,
  ] = await Promise.all([
    totalsFor(current),
    totalsFor(previous),
    seriesFor(periods),
    topProducts(current, 10),
    categorySales(current),
    breakdown(current, "shippingAddressDetails.province"),
    breakdown(current, "paymentMethod"),
    Order.aggregate([
      { $match: { createdAt: current } },
      { $group: { _id: "$status", orders: { $sum: 1 } } },
    ]),
  ]);
  return {
    from: periods.from,
    to: periods.to,
    days: periods.days,
    totals,
    previousTotals,
    ...series,
    products,
    categories,
    districts,
    methods,
    statuses: Object.fromEntries(statuses.map((row) => [row._id, row.orders])),
  };
};

/** Things waiting for someone, limited to what the user can act on. */
const getTasks = async (user) => {
  const allowed = (key) => hasPermission(user, key);
  const count = (permission, query) => (allowed(permission) ? query() : 0);
  const [orders, returns, messages, reviews, approvals, merchants, stock] =
    await Promise.all([
      count("orders.view", () => Order.countDocuments({ status: "pending" })),
      count("orders.view", () =>
        ReturnRequest.countDocuments({ status: "requested" }),
      ),
      count("messages.manage", () =>
        ContactMessage.countDocuments({ status: "new" }),
      ),
      count("reviews.manage", () =>
        Review.countDocuments({
          reply: { $in: ["", null] },
          isHidden: { $ne: true },
        }),
      ),
      count("products.manage", () =>
        Product.countDocuments({ isActive: false }),
      ),
      count("customers.manage", () =>
        User.countDocuments({ role: "merchant", merchantStatus: "pending" }),
      ),
      allowed("inventory.manage")
        ? Product.aggregate([
            ...stockRowStages,
            {
              $facet: {
                low: [{ $match: LEVELS.low }, { $count: "count" }],
                out: [{ $match: LEVELS.out }, { $count: "count" }],
                items: [
                  { $match: { $or: [LEVELS.low, LEVELS.out] } },
                  { $sort: { stock: 1, name: 1 } },
                  { $limit: 6 },
                ],
              },
            },
          ])
        : [null],
    ]);
  return {
    orders,
    returns,
    messages,
    reviews,
    approvals,
    merchants,
    lowStock: stock[0]?.low[0]?.count || 0,
    outOfStock: stock[0]?.out[0]?.count || 0,
    stockItems: stock[0]?.items || [],
  };
};

module.exports = { getReport, getTasks };

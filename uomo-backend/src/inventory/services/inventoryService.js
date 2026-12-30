const Product = require("../../models/productModel");
const StockMovement = require("../../models/stockMovementModel");
const stockService = require("./stockService");
const httpError = require("../../utils/httpError");
const { contains, assertObjectId } = require("../../utils/query");

/** One row per thing that holds stock: each variant, or the product itself. */
const stockRowStages = [
  {
    $lookup: {
      from: "variants",
      localField: "_id",
      foreignField: "product",
      as: "options",
    },
  },
  {
    $unwind: { path: "$options", preserveNullAndEmptyArrays: true },
  },
  {
    $project: {
      productId: "$_id",
      _id: { $ifNull: ["$options._id", "$_id"] },
      variantId: "$options._id",
      name: 1,
      image: {
        $ifNull: [
          { $arrayElemAt: ["$options.images", 0] },
          { $arrayElemAt: ["$images", 0] },
        ],
      },
      color: "$options.color",
      size: "$options.size",
      sku: { $ifNull: ["$options.sku", "$sku"] },
      stock: { $ifNull: ["$options.stock", "$stock"] },
      price: {
        $cond: [{ $gt: ["$options.price", 0] }, "$options.price", "$price"],
      },
      threshold: { $ifNull: ["$lowStockThreshold", 5] },
      tracked: { $ne: ["$trackInventory", false] },
    },
  },
];

const LEVELS = {
  out: { tracked: true, stock: { $lte: 0 } },
  low: {
    tracked: true,
    stock: { $gt: 0 },
    $expr: { $lte: ["$stock", "$threshold"] },
  },
  ok: {
    $or: [{ tracked: false }, { $expr: { $gt: ["$stock", "$threshold"] } }],
  },
};

const listStock = async ({ search, level }, { page, limit, skip }) => {
  const [result] = await Product.aggregate([
    ...stockRowStages,
    ...(search
      ? [
          {
            $match: {
              $or: [{ name: contains(search) }, { sku: contains(search) }],
            },
          },
        ]
      : []),
    {
      $facet: {
        items: [
          ...(LEVELS[level] ? [{ $match: LEVELS[level] }] : []),
          { $sort: { stock: 1, name: 1, _id: 1 } },
          { $skip: skip },
          { $limit: limit },
        ],
        total: [
          ...(LEVELS[level] ? [{ $match: LEVELS[level] }] : []),
          { $count: "count" },
        ],
        out: [{ $match: LEVELS.out }, { $count: "count" }],
        low: [{ $match: LEVELS.low }, { $count: "count" }],
        all: [{ $count: "count" }],
      },
    },
  ]);
  const count = (rows) => rows[0]?.count || 0;
  return {
    items: result.items,
    total: count(result.total),
    page,
    limit,
    counts: {
      all: count(result.all),
      low: count(result.low),
      out: count(result.out),
    },
  };
};

const adjustStock = async (
  { productId, variantId, change, reason, note },
  user,
) => {
  const updated = await stockService.applyChange({
    productId,
    variantId,
    change,
    reason,
    note,
    userId: user.id,
  });
  if (!updated) {
    throw httpError(400, "There is not enough stock to remove that many");
  }
  return { stock: updated.stock };
};

const listMovements = async ({ product, variant }, { page, limit, skip }) => {
  const filter = {};
  if (product) filter.product = assertObjectId(product, "product");
  if (variant) filter.variant = assertObjectId(variant, "variant");
  const [items, total] = await Promise.all([
    StockMovement.find(filter)
      .populate("product", "name")
      .populate("variant", "color size")
      .populate("user", "name")
      .sort("-createdAt")
      .skip(skip)
      .limit(limit)
      .lean(),
    StockMovement.countDocuments(filter),
  ]);
  return { items, total, page, limit };
};

module.exports = {
  stockRowStages,
  LEVELS,
  listStock,
  adjustStock,
  listMovements,
};

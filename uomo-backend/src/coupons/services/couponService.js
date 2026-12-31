const Coupon = require("../../models/couponModel");
const Order = require("../../models/orderModel");
const httpError = require("../../utils/httpError");
const { contains, escapeRegex } = require("../../utils/query");

const formatAmount = (value) => `৳${Number(value).toLocaleString("en-US")}`;

const countCustomerUses = (code, { userId, email }) => {
  const identity = [];
  if (userId) identity.push({ user: userId });
  if (email) {
    const match = new RegExp(`^${escapeRegex(email)}$`, "i");
    identity.push({ "billingAddress.email": match });
  }
  if (!identity.length) return 0;
  return Order.countDocuments({
    couponCode: code,
    status: { $ne: "cancelled" },
    $or: identity,
  });
};

/**
 * Check a code against a priced cart. Returns the discount, or throws an error
 * that says why the code does not apply.
 */
const evaluateCoupon = async (rawCode, { lines, subtotal, userId, email }) => {
  const code = String(rawCode || "")
    .trim()
    .toUpperCase();
  const coupon = code ? await Coupon.findOne({ code }).lean() : null;
  if (!coupon || !coupon.isActive) {
    throw httpError(400, "That coupon code is not valid");
  }

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) {
    throw httpError(400, "That coupon is not active yet");
  }
  if (coupon.endsAt && coupon.endsAt < now) {
    throw httpError(400, "That coupon has expired");
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw httpError(400, "That coupon has been fully used");
  }
  if (subtotal < coupon.minSubtotal) {
    throw httpError(
      400,
      `Spend ${formatAmount(coupon.minSubtotal)} or more to use this coupon`,
    );
  }

  const eligible = coupon.categories.length
    ? lines
        .filter((line) => coupon.categories.includes(line.category))
        .reduce((sum, line) => sum + line.price * line.quantity, 0)
    : subtotal;
  if (eligible <= 0) {
    throw httpError(
      400,
      `That coupon only applies to ${coupon.categories.join(", ")}`,
    );
  }

  if (coupon.perCustomerLimit) {
    const used = await countCustomerUses(code, { userId, email });
    if (used >= coupon.perCustomerLimit) {
      throw httpError(400, "You have already used that coupon");
    }
  }

  let discount = 0;
  if (coupon.type === "percent") discount = (eligible * coupon.value) / 100;
  if (coupon.type === "fixed") discount = coupon.value;
  if (coupon.type === "percent" && coupon.maxDiscount) {
    discount = Math.min(discount, coupon.maxDiscount);
  }

  return {
    code,
    description: coupon.description,
    discount: Math.round(Math.min(discount, eligible) * 100) / 100,
    freeShipping: coupon.type === "free_shipping",
  };
};

/** Count a use, respecting the limit even when two orders arrive together. */
const redeemCoupon = async (code) => {
  const redeemed = await Coupon.findOneAndUpdate(
    {
      code,
      isActive: true,
      $or: [
        { usageLimit: 0 },
        { $expr: { $lt: ["$usedCount", "$usageLimit"] } },
      ],
    },
    { $inc: { usedCount: 1 } },
  );
  if (!redeemed) throw httpError(409, "That coupon has been fully used");
};

const releaseCoupon = (code) =>
  Coupon.updateOne(
    { code, usedCount: { $gt: 0 } },
    { $inc: { usedCount: -1 } },
  );

const listCoupons = async ({ search }, { page, limit, skip, sort }) => {
  const filter = search
    ? { $or: [{ code: contains(search) }, { description: contains(search) }] }
    : {};
  const [items, total] = await Promise.all([
    Coupon.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Coupon.countDocuments(filter),
  ]);
  return { items, total, page, limit };
};

const saveCoupon = async (id, payload) => {
  const coupon = id
    ? await Coupon.findByIdAndUpdate(id, payload, {
        returnDocument: "after",
        runValidators: true,
      }).lean()
    : await Coupon.create(payload);
  if (!coupon) throw httpError(404, "Coupon not found");
  return coupon;
};

const deleteCoupon = async (id) => {
  if (!(await Coupon.findByIdAndDelete(id))) {
    throw httpError(404, "Coupon not found");
  }
};

module.exports = {
  evaluateCoupon,
  redeemCoupon,
  releaseCoupon,
  listCoupons,
  saveCoupon,
  deleteCoupon,
};

const mongoose = require("mongoose");
const Product = require("../../models/productModel");
const httpError = require("../../utils/httpError");
const couponService = require("../../coupons/services/couponService");
const deliveryChargeService = require("../../delivery-charge/services/deliveryChargeService");

const round = (value) => Math.round(value * 100) / 100;

/**
 * Build order lines from product ids and quantities. Prices, names and stock
 * always come from the database; anything else the browser sends is ignored.
 */
const priceLines = async (items) => {
  if (!Array.isArray(items) || !items.length) {
    throw httpError(400, "Your cart is empty");
  }
  if (items.length > 100) throw httpError(400, "Too many items in one order");

  // Two entries for the same product and option become one line
  const merged = new Map();
  items.forEach((item) => {
    const product = String(item?.product || "");
    const variantId = String(item?.variantId || "");
    const quantity = Number(item?.quantity);
    if (!mongoose.isValidObjectId(product)) {
      throw httpError(400, "One of the items in your cart is not valid");
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
      throw httpError(400, "Quantities must be whole numbers of 1 or more");
    }
    const key = `${product}:${variantId}`;
    const existing = merged.get(key);
    merged.set(key, {
      product,
      variantId,
      quantity: quantity + (existing?.quantity || 0),
    });
  });
  const wanted = [...merged.values()];

  const products = await Product.find({
    _id: { $in: wanted.map((item) => item.product) },
    ...Product.publicFilter(),
  })
    .populate("variants")
    .lean();
  const byId = new Map(products.map((item) => [String(item._id), item]));

  return wanted.map(({ product: productId, variantId, quantity }) => {
    const product = byId.get(productId);
    if (!product) {
      throw httpError(
        409,
        "An item in your cart is no longer available. Remove it to continue.",
      );
    }

    const variants = (product.variants || []).filter(
      (item) => item && item.isActive !== false,
    );
    const variant = variantId
      ? variants.find((item) => String(item._id) === variantId)
      : null;
    if (variantId && !variant) {
      throw httpError(
        409,
        `The option you chose for ${product.name} is no longer available`,
      );
    }
    if (!variant && variants.length) {
      throw httpError(409, `Choose an option for ${product.name}`);
    }

    const trackInventory = product.trackInventory !== false;
    const stock = Number((variant || product).stock || 0);
    if (trackInventory && stock < quantity) {
      throw httpError(
        409,
        stock > 0
          ? `Only ${stock} of ${product.name} left in stock`
          : `${product.name} is out of stock`,
      );
    }

    return {
      product: productId,
      productName: product.name,
      image: variant?.images?.[0] || product.images?.[0] || "",
      variantId,
      color: variant?.color || "",
      size: variant?.size || "",
      sku: variant?.sku || product.sku || "",
      quantity,
      price: Number(variant?.price) > 0 ? variant.price : product.price,
      // Used while pricing; not stored on the order
      category: product.category || "",
      trackInventory,
    };
  });
};

const quoteOrder = async ({
  items,
  couponCode,
  city,
  district,
  userId,
  email,
}) => {
  const lines = await priceLines(items);
  const subtotal = round(
    lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
  );
  const coupon = couponCode
    ? await couponService.evaluateCoupon(couponCode, {
        lines,
        subtotal,
        userId,
        email,
      })
    : null;

  // Without a district the delivery cost is not known yet
  const delivery = district
    ? await deliveryChargeService.getDeliveryCharge({
        city,
        district,
        subtotal,
      })
    : null;
  const discount = coupon?.discount || 0;
  const deliveryCharge = coupon?.freeShipping ? 0 : delivery?.amount || 0;

  return {
    lines,
    subtotal,
    discount,
    coupon,
    deliveryCharge,
    deliveryZone: delivery?.zone || null,
    deliveryLabel: delivery?.label || null,
    total: round(subtotal - discount + deliveryCharge),
  };
};

module.exports = { priceLines, quoteOrder };

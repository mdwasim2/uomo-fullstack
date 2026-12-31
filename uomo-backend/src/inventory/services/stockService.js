const Product = require("../../models/productModel");
const Variant = require("../../models/variantModel");
const StockMovement = require("../../models/stockMovementModel");
const httpError = require("../../utils/httpError");
const { notify } = require("../../notifications/services/notificationService");

/** Tell staff once, at the moment stock crosses the product's threshold. */
const warnIfLow = async (product, before, after, label) => {
  const threshold = product.lowStockThreshold ?? 5;
  if (before > threshold && after <= threshold) {
    await notify({
      type: "stock",
      title: after > 0 ? `${label} is running low` : `${label} is out of stock`,
      body: `${after} left`,
      link: `/inventory?search=${encodeURIComponent(product.name)}`,
      permission: "inventory.manage",
    });
  }
};

/**
 * Change stock by `change` in one atomic step. A decrease that would go below
 * zero changes nothing and returns null, so two shoppers cannot both buy the
 * last item.
 */
const applyChange = async ({
  productId,
  variantId,
  change,
  reason,
  note,
  orderId,
  userId,
}) => {
  const Model = variantId ? Variant : Product;
  const filter = {
    _id: variantId || productId,
    ...(variantId ? { product: productId } : {}),
    ...(change < 0 ? { stock: { $gte: -change } } : {}),
  };
  const updated = await Model.findOneAndUpdate(
    filter,
    { $inc: { stock: change } },
    { returnDocument: "after" },
  ).lean();
  if (!updated) return null;

  const [product] = await Promise.all([
    Product.findById(productId).select("name lowStockThreshold").lean(),
    StockMovement.create({
      product: productId,
      variant: variantId || undefined,
      change,
      stockAfter: updated.stock,
      reason,
      note,
      order: orderId,
      user: userId,
    }),
  ]);
  if (change < 0 && product) {
    const options = variantId
      ? [updated.color, updated.size].filter(Boolean).join(" / ")
      : "";
    await warnIfLow(
      product,
      updated.stock - change,
      updated.stock,
      options ? `${product.name} (${options})` : product.name,
    );
  }
  return updated;
};

/**
 * Take stock for every line, or for none. Written as conditional updates with
 * an undo step so it also works on a standalone MongoDB, which has no
 * transactions.
 */
const reserveLines = async (lines, { orderId, userId }) => {
  const taken = [];
  for (const line of lines.filter((item) => item.trackInventory)) {
    const change = {
      productId: line.product,
      variantId: line.variantId || null,
      orderId,
      userId,
    };
    const updated = await applyChange({
      ...change,
      change: -line.quantity,
      reason: "sale",
    });
    if (!updated) {
      for (const item of taken) {
        await applyChange({
          ...item,
          reason: "cancellation",
          note: "Order not completed",
        });
      }
      throw httpError(
        409,
        `${line.productName} just sold out in the quantity you chose`,
      );
    }
    taken.push({ ...change, change: line.quantity });
  }
};

const restoreLines = async (lines, { orderId, userId, reason }) => {
  for (const line of lines) {
    const product = await Product.findById(line.product)
      .select("trackInventory")
      .lean();
    if (product && product.trackInventory !== false) {
      await applyChange({
        productId: line.product,
        variantId: line.variantId || null,
        change: line.quantity,
        reason,
        orderId,
        userId,
      });
    }
  }
};

module.exports = { applyChange, reserveLines, restoreLines };

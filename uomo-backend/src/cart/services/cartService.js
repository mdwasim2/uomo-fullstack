const mongoose = require("mongoose");
const Cart = require("../../models/cartModel");
const Product = require("../../models/productModel");
const Variant = require("../../models/variantModel");
const User = require("../../models/userModel");
const httpError = require("../../utils/httpError");
const { contains, parseListOptions } = require("../../utils/query");
const {
  renotify,
  amendNotice,
  removeNotice,
} = require("../../notifications/services/notificationService");

const noticeKey = (userId) => `cart:${userId}`;

const describeCart = (cart) => {
  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  return `${count} ${count === 1 ? "item" : "items"}, ৳${cart.total.toLocaleString("en-US")}`;
};

/** Tell the team about a cart that has not become an order yet. */
const announceCart = async (cart) => {
  const user = await User.findById(cart.user).select("name").lean();
  await renotify({
    type: "cart",
    key: noticeKey(cart.user),
    title: `${user?.name || "A customer"} added to their cart`,
    body: describeCart(cart),
    link: `/incomplete-orders?customer=${cart.user}`,
    permission: "orders.view",
  });
};

const refreshNotice = (cart) =>
  cart.items.length
    ? amendNotice(noticeKey(cart.user), { body: describeCart(cart) })
    : removeNotice(noticeKey(cart.user));

/** Current price and option details; the browser's copy may be out of date. */
const findLine = async ({ product: productId, variantId }) => {
  if (!mongoose.isValidObjectId(productId)) {
    throw httpError(400, "Invalid product");
  }
  const product = await Product.findOne({
    _id: productId,
    ...Product.publicFilter(),
  }).lean();
  if (!product) throw httpError(404, "This product is no longer available");
  const variant = mongoose.isValidObjectId(variantId)
    ? await Variant.findOne({ _id: variantId, product: productId }).lean()
    : null;
  if (variantId && !variant) {
    throw httpError(404, "This option is no longer available");
  }
  return {
    product: productId,
    variantId: variant?._id,
    color: variant?.color || "",
    size: variant?.size || "",
    sku: variant?.sku || product.sku || "",
    price: Number(variant?.price) > 0 ? variant.price : product.price,
  };
};

const parseQuantity = (value) => {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 999) {
    throw httpError(400, "Quantity must be a whole number");
  }
  return quantity;
};

/** The cart with today's prices, without products that left the store. */
const getCartByUser = async (userId) => {
  const cart = await Cart.findOne({ user: userId })
    .populate({ path: "items.product", match: Product.publicFilter() })
    .populate("items.variantId", "price stock")
    .lean();
  if (!cart) return null;
  const items = cart.items
    .filter((item) => item.product)
    .map((item) => {
      const variant = item.variantId;
      return {
        ...item,
        variantId: variant?._id,
        price: Number(variant?.price) > 0 ? variant.price : item.product.price,
        // null when stock is not tracked
        stock:
          item.product.trackInventory === false
            ? null
            : (variant || item.product).stock,
      };
    });
  return { ...cart, items, total: calculateTotal(items) };
};

const createCart = async (userId) =>
  Cart.create({ user: userId, items: [], total: 0 });

const calculateTotal = (items) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

const isSameCartLine = (cartItem, item) => {
  const sameProduct = cartItem.product.toString() === item.product.toString();
  const currentVariant = cartItem.variantId
    ? cartItem.variantId.toString()
    : "";
  const incomingVariant = item.variantId ? item.variantId.toString() : "";

  return sameProduct && currentVariant === incomingVariant;
};

const addItemToCart = async (userId, request) => {
  const item = {
    ...(await findLine(request)),
    quantity: Math.max(1, parseQuantity(request.quantity)),
  };
  const cart =
    (await Cart.findOne({ user: userId })) || (await createCart(userId));

  const existing = cart.items.find((cartItem) =>
    isSameCartLine(cartItem, item),
  );

  if (existing) {
    existing.quantity += item.quantity;
    existing.price = item.price;
  } else {
    cart.items.push(item);
  }

  cart.total = calculateTotal(cart.items);
  await cart.save();
  await announceCart(cart);

  return cart;
};

const updateCartItem = async (userId, productId, updates) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return null;

  const variantId = updates?.variantId ? updates.variantId.toString() : "";

  const existing = cart.items.find(
    (item) =>
      item.product.toString() === productId.toString() &&
      (item.variantId ? item.variantId.toString() : "") === variantId,
  );

  if (!existing) return null;

  if (updates.quantity !== undefined) {
    existing.quantity = parseQuantity(updates.quantity);
  }
  existing.price = (await findLine({ product: productId, variantId })).price;

  cart.items = cart.items.filter((item) => item.quantity > 0);
  cart.total = calculateTotal(cart.items);

  await cart.save();
  await refreshNotice(cart);
  return cart;
};

const removeCartItem = async (userId, productId, options = {}) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return null;

  const variantId = options?.variantId ? options.variantId.toString() : "";

  cart.items = cart.items.filter(
    (item) =>
      !(
        item.product.toString() === productId.toString() &&
        (item.variantId ? item.variantId.toString() : "") === variantId
      ),
  );
  cart.total = calculateTotal(cart.items);

  await cart.save();
  await refreshNotice(cart);
  return cart;
};

const clearCart = async (userId) => {
  const cart = await Cart.findOneAndUpdate(
    { user: userId },
    { items: [], total: 0 },
    { returnDocument: "after", upsert: true },
  ).lean();
  await removeNotice(noticeKey(userId));
  return cart;
};

/** Carts of signed-in customers that have not become an order. */
const listIncomplete = async (query) => {
  const { page, limit, skip } = parseListOptions(query);
  const filter = { "items.0": { $exists: true } };
  if (mongoose.isValidObjectId(query.customer)) {
    filter.user = query.customer;
  } else if (query.search) {
    const match = contains(query.search);
    filter.user = {
      $in: await User.find({
        $or: [{ name: match }, { email: match }, { phone: match }],
      }).distinct("_id"),
    };
  }
  const [items, total] = await Promise.all([
    Cart.find(filter)
      .sort("-updatedAt")
      .skip(skip)
      .limit(limit)
      .populate("user", "name email phone")
      .populate("items.product", "name images")
      .lean(),
    Cart.countDocuments(filter),
  ]);
  return { items, total, page, limit };
};

module.exports = {
  getCartByUser,
  addItemToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  listIncomplete,
  createCart,
};

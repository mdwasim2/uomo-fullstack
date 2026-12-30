const Cart = require("../../models/cartModel");

const getCartByUser = async (userId) =>
  Cart.findOne({ user: userId }).populate("items.product").lean();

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

const addItemToCart = async (userId, item) => {
  const cart =
    (await Cart.findOne({ user: userId })) || (await createCart(userId));

  const existing = cart.items.find((cartItem) =>
    isSameCartLine(cartItem, item),
  );

  if (existing) {
    existing.quantity += item.quantity;
    existing.price = item.price;
    if (item.variantId !== undefined) existing.variantId = item.variantId;
    if (item.color !== undefined) existing.color = item.color;
    if (item.size !== undefined) existing.size = item.size;
    if (item.sku !== undefined) existing.sku = item.sku;
  } else {
    cart.items.push(item);
  }

  cart.total = calculateTotal(cart.items);
  await cart.save();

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

  if (updates.quantity !== undefined) existing.quantity = updates.quantity;
  if (updates.price !== undefined) existing.price = updates.price;
  if (updates.color !== undefined) existing.color = updates.color;
  if (updates.size !== undefined) existing.size = updates.size;
  if (updates.sku !== undefined) existing.sku = updates.sku;

  cart.items = cart.items.filter((item) => item.quantity > 0);
  cart.total = calculateTotal(cart.items);

  await cart.save();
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
  return cart;
};

const clearCart = async (userId) =>
  Cart.findOneAndUpdate(
    { user: userId },
    { items: [], total: 0 },
    { new: true, upsert: true },
  ).lean();

module.exports = {
  getCartByUser,
  addItemToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  createCart,
};

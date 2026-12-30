const asyncHandler = require("express-async-handler");
const cartService = require("../services/cartService");

const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCartByUser(req.user.id);
  if (!cart) return res.json({ items: [], total: 0 });
  res.json(cart);
});

const addItem = asyncHandler(async (req, res) => {
  const { product, quantity, price, variantId, color, size, sku } = req.body;
  if (!product || !quantity || !price) {
    res.status(400);
    throw new Error("product, quantity and price are required");
  }

  const cart = await cartService.addItemToCart(req.user.id, {
    product,
    quantity,
    price,
    variantId,
    color,
    size,
    sku,
  });

  res.status(201).json(cart);
});

const updateItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity, price, variantId, color, size, sku } = req.body;

  const cart = await cartService.updateCartItem(req.user.id, productId, {
    quantity,
    price,
    variantId,
    color,
    size,
    sku,
  });

  if (!cart) {
    res.status(404);
    throw new Error("Cart item not found");
  }

  res.json(cart);
});

const removeItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { variantId } = req.query;
  const cart = await cartService.removeCartItem(req.user.id, productId, {
    variantId,
  });
  if (!cart) {
    res.status(404);
    throw new Error("Cart not found");
  }

  res.json(cart);
});

const clear = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user.id);
  res.json(cart);
});

module.exports = { getCart, addItem, updateItem, removeItem, clear };

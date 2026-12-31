const asyncHandler = require("express-async-handler");
const cartService = require("../services/cartService");

const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCartByUser(req.user.id);
  if (!cart) return res.json({ items: [], total: 0 });
  res.json(cart);
});

const addItem = asyncHandler(async (req, res) => {
  const { product, quantity, variantId } = req.body;
  if (!product || !quantity) {
    res.status(400);
    throw new Error("product and quantity are required");
  }

  const cart = await cartService.addItemToCart(req.user.id, {
    product,
    quantity,
    variantId,
  });

  res.status(201).json(cart);
});

const updateItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity, variantId } = req.body;

  const cart = await cartService.updateCartItem(req.user.id, productId, {
    quantity,
    variantId,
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

const listIncomplete = asyncHandler(async (req, res) => {
  res.json(await cartService.listIncomplete(req.query));
});

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clear,
  listIncomplete,
};

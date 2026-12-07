import { Router } from "express";
import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import { protect, requireRole } from "../middleware/auth.js";
import { HttpError, asyncHandler } from "../utils/httpError.js";
import { totals } from "../utils/pricing.js";

const router = Router();
router.use(protect, requireRole("user"));

export function serializeCart(cart) {
  const items = cart.items
    .filter((i) => i.product && i.product.name) // skip products an admin has deleted
    .map((i) => ({
      productId: i.product._id,
      name: i.product.name,
      category: i.product.category,
      price: i.product.price,
      stock: i.product.stock,
      tone: i.product.tone,
      qty: i.qty,
    }));
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  return { items, count: items.reduce((n, i) => n + i.qty, 0), ...totals(subtotal) };
}

const getCart = async (userId) =>
  (await Cart.findOne({ user: userId })) || new Cart({ user: userId, items: [] });

const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, "Invalid product id");
};

// GET /api/cart
router.get("/", asyncHandler(async (req, res) => {
  const cart = await getCart(req.user._id);
  await cart.populate("items.product");
  res.json(serializeCart(cart));
}));

// POST /api/cart/items { productId, qty }
router.post("/items", asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const qty = Number.parseInt(req.body.qty ?? 1, 10);
  checkId(productId);
  if (!Number.isInteger(qty) || qty < 1) throw new HttpError(400, "Quantity must be a whole number, 1 or more");

  const product = await Product.findById(productId);
  if (!product) throw new HttpError(404, "Product not found");
  if (product.stock < 1) throw new HttpError(409, `${product.name} is out of stock`);

  const cart = await getCart(req.user._id);
  const line = cart.items.find((i) => i.product.equals(product._id));
  const newQty = (line ? line.qty : 0) + qty;
  if (newQty > product.stock) throw new HttpError(409, `Only ${product.stock} of ${product.name} in stock`);

  if (line) line.qty = newQty;
  else cart.items.push({ product: product._id, qty });
  await cart.save();
  await cart.populate("items.product");
  res.status(201).json(serializeCart(cart));
}));

// PATCH /api/cart/items/:productId { qty }   (qty 0 removes the item)
router.patch("/items/:productId", asyncHandler(async (req, res) => {
  checkId(req.params.productId);
  const qty = Number.parseInt(req.body.qty, 10);
  if (!Number.isInteger(qty) || qty < 0) throw new HttpError(400, "Quantity must be a whole number, 0 or more");

  const cart = await getCart(req.user._id);
  const idx = cart.items.findIndex((i) => i.product.equals(req.params.productId));
  if (idx < 0) throw new HttpError(404, "That item is not in your cart");

  if (qty === 0) {
    cart.items.splice(idx, 1);
  } else {
    const product = await Product.findById(req.params.productId);
    if (!product) cart.items.splice(idx, 1);
    else if (qty > product.stock) throw new HttpError(409, `Only ${product.stock} of ${product.name} in stock`);
    else cart.items[idx].qty = qty;
  }
  await cart.save();
  await cart.populate("items.product");
  res.json(serializeCart(cart));
}));

// DELETE /api/cart/items/:productId
router.delete("/items/:productId", asyncHandler(async (req, res) => {
  checkId(req.params.productId);
  const cart = await getCart(req.user._id);
  cart.items = cart.items.filter((i) => !i.product.equals(req.params.productId));
  await cart.save();
  await cart.populate("items.product");
  res.json(serializeCart(cart));
}));

export default router;

import { Router } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { protect, requireRole } from "../middleware/auth.js";
import { HttpError, asyncHandler, str } from "../utils/httpError.js";

const router = Router();
router.use(protect, requireRole("admin"));
const LOW_STOCK = 5;

const checkId = (id, what = "item") => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, `${what} not found`);
};

function parseProduct(body) {
  const errors = {};
  const name = str(body.name);
  const category = str(body.category);
  const price = Number(body.price);
  const stock = Number(body.stock);
  const rating = body.rating === undefined || body.rating === "" ? 4 : Number(body.rating);
  const tone = str(body.tone) || "#4b5563";
  if (!name) errors.name = "Name is required";
  if (!category) errors.category = "Category is required";
  if (!Number.isFinite(price) || price < 0) errors.price = "Price must be 0 or more";
  if (!Number.isInteger(stock) || stock < 0) errors.stock = "Stock must be a whole number, 0 or more";
  if (!Number.isFinite(rating) || rating < 0 || rating > 5) errors.rating = "Rating must be between 0 and 5";
  if (!/^#[0-9a-fA-F]{6}$/.test(tone)) errors.tone = "Colour must look like #aabbcc";
  if (Object.keys(errors).length) throw new HttpError(400, "Please fix the highlighted fields", errors);
  return { name, category, price, stock, rating, tone, description: str(body.description) };
}

const restoreStock = (order) =>
  Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));

// ---- Inventory ----
// GET /api/admin/inventory
router.get("/inventory", asyncHandler(async (req, res) => {
  const products = await Product.find().sort({ createdAt: 1, _id: 1 });
  const summary = {
    totalProducts: products.length,
    totalUnits: products.reduce((n, p) => n + p.stock, 0),
    lowStock: products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK).length,
    outOfStock: products.filter((p) => p.stock === 0).length,
    inventoryValue: products.reduce((n, p) => n + p.stock * p.price, 0),
  };
  res.json({ summary, products, lowStockThreshold: LOW_STOCK });
}));

// POST /api/admin/products
router.post("/products", asyncHandler(async (req, res) => {
  res.status(201).json({ product: await Product.create(parseProduct(req.body)) });
}));

// PUT /api/admin/products/:id
router.put("/products/:id", asyncHandler(async (req, res) => {
  checkId(req.params.id, "Product");
  const product = await Product.findByIdAndUpdate(req.params.id, parseProduct(req.body), { new: true, runValidators: true });
  if (!product) throw new HttpError(404, "Product not found");
  res.json({ product });
}));

// PATCH /api/admin/products/:id/stock { stock }
router.patch("/products/:id/stock", asyncHandler(async (req, res) => {
  checkId(req.params.id, "Product");
  const stock = Number(req.body.stock);
  if (!Number.isInteger(stock) || stock < 0) throw new HttpError(400, "Stock must be a whole number, 0 or more");
  const product = await Product.findByIdAndUpdate(req.params.id, { stock }, { new: true });
  if (!product) throw new HttpError(404, "Product not found");
  res.json({ product });
}));

// DELETE /api/admin/products/:id
router.delete("/products/:id", asyncHandler(async (req, res) => {
  checkId(req.params.id, "Product");
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new HttpError(404, "Product not found");
  res.json({ message: "Product removed", id: product._id });
}));

// ---- Orders ----
// GET /api/admin/orders
router.get("/orders", asyncHandler(async (req, res) => {
  res.json({ orders: await Order.find().sort({ createdAt: -1 }).populate("user", "name email") });
}));

const NEXT_STATUS = { placed: ["shipped", "cancelled"], shipped: ["delivered", "cancelled"] };

// PATCH /api/admin/orders/:id/status { status }
router.patch("/orders/:id/status", asyncHandler(async (req, res) => {
  checkId(req.params.id, "Order");
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, "Order not found");
  const { status } = req.body;
  if (!(NEXT_STATUS[order.status] || []).includes(status)) {
    throw new HttpError(400, `An order that is "${order.status}" cannot be changed to "${status}"`);
  }
  if (status === "cancelled") await restoreStock(order);
  if (status === "delivered") order.deliveredAt = new Date();
  order.status = status;
  await order.save();
  res.json({ order });
}));

// ---- Returns ----
// GET /api/admin/returns (every order that has a return request, newest first)
router.get("/returns", asyncHandler(async (req, res) => {
  const orders = await Order.find({ returnStatus: { $ne: "none" } })
    .sort({ returnRequestedAt: -1 })
    .populate("user", "name email");
  res.json({ orders });
}));

// PATCH /api/admin/returns/:id { action: "approve" | "reject" }
router.patch("/returns/:id", asyncHandler(async (req, res) => {
  checkId(req.params.id, "Order");
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, "Order not found");
  if (order.returnStatus !== "requested") throw new HttpError(409, "This order has no pending return request");

  const { action } = req.body;
  if (action === "approve") {
    order.returnStatus = "approved";
    order.status = "returned";
    await restoreStock(order);
  } else if (action === "reject") {
    order.returnStatus = "rejected";
  } else {
    throw new HttpError(400, 'action must be "approve" or "reject"');
  }
  await order.save();
  res.json({ order });
}));

export default router;

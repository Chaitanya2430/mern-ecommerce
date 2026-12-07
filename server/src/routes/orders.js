import { Router } from "express";
import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { protect, requireRole } from "../middleware/auth.js";
import { HttpError, asyncHandler, str } from "../utils/httpError.js";
import { totals } from "../utils/pricing.js";

const router = Router();
router.use(protect, requireRole("user"));
const RETURN_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

// POST /api/orders { shippingAddress, paymentMethod: "COD" }
router.post("/", asyncHandler(async (req, res) => {
  const a = req.body.shippingAddress || {};
  const address = {
    name: str(a.name), phone: str(a.phone), address: str(a.address),
    city: str(a.city), state: str(a.state), pin: str(a.pin),
  };
  const errors = {};
  if (!address.name) errors.name = "Enter your full name";
  if (!/^\d{10}$/.test(address.phone)) errors.phone = "Enter a 10-digit phone number";
  if (!address.address) errors.address = "Enter your address";
  if (!address.city) errors.city = "Enter your city";
  if (!address.state) errors.state = "Enter your state";
  if (!/^\d{6}$/.test(address.pin)) errors.pin = "Enter a 6-digit PIN code";
  if (Object.keys(errors).length) throw new HttpError(400, "Please fix the shipping details", errors);

  if ((req.body.paymentMethod || "COD") !== "COD") throw new HttpError(400, "Only Cash on Delivery is available");

  const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
  const lines = cart ? cart.items.filter((i) => i.product && i.product.name) : [];
  if (!lines.length) throw new HttpError(400, "Your cart is empty");

  // Reserve stock atomically per product, and undo everything if anything fails.
  const reserved = [];
  try {
    for (const l of lines) {
      const ok = await Product.findOneAndUpdate(
        { _id: l.product._id, stock: { $gte: l.qty } },
        { $inc: { stock: -l.qty } }
      );
      if (!ok) throw new HttpError(409, `${l.product.name} no longer has ${l.qty} in stock. Please update your cart`);
      reserved.push(l);
    }
    const items = lines.map((l) => ({ product: l.product._id, name: l.product.name, price: l.product.price, qty: l.qty }));
    const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
    const order = await Order.create({
      user: req.user._id, items, shippingAddress: address, paymentMethod: "COD", ...totals(subtotal),
    });
    cart.items = [];
    await cart.save();
    res.status(201).json({ order });
  } catch (err) {
    await Promise.all(reserved.map((l) => Product.updateOne({ _id: l.product._id }, { $inc: { stock: l.qty } })));
    throw err;
  }
}));

// GET /api/orders (my orders)
router.get("/", asyncHandler(async (req, res) => {
  res.json({ orders: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }) });
}));

// GET /api/orders/:id
router.get("/:id", asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, "Order not found");
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new HttpError(404, "Order not found");
  res.json({ order });
}));

// POST /api/orders/:id/return { reason }
router.post("/:id/return", asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, "Order not found");
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new HttpError(404, "Order not found");
  if (order.status !== "delivered") throw new HttpError(400, "Only delivered orders can be returned");
  if (order.returnStatus !== "none") throw new HttpError(409, "A return was already requested for this order");
  const deliveredAt = order.deliveredAt || order.updatedAt;
  if (Date.now() - deliveredAt.getTime() > RETURN_WINDOW_MS) throw new HttpError(400, "The 7-day return window has passed");
  const reason = str(req.body.reason);
  if (reason.length < 5) throw new HttpError(400, "Please give a reason (at least 5 characters)");

  order.returnStatus = "requested";
  order.returnReason = reason;
  order.returnRequestedAt = new Date();
  await order.save();
  res.json({ order });
}));

export default router;

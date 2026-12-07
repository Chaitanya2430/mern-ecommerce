import { Router } from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import { HttpError, asyncHandler } from "../utils/httpError.js";

const router = Router();
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/products?q=&category=a,b&maxPrice=&minRating=&sort=low|high|rating|new&page=&limit=
router.get("/", asyncHandler(async (req, res) => {
  const { q, category, maxPrice, minRating, sort } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 8));

  const filter = {};
  if (q) filter.name = { $regex: escapeRegex(String(q)), $options: "i" };
  if (category) filter.category = { $in: String(category).split(",").filter(Boolean) };
  if (maxPrice !== undefined && maxPrice !== "" && !Number.isNaN(+maxPrice)) filter.price = { $lte: +maxPrice };
  if (minRating !== undefined && minRating !== "" && !Number.isNaN(+minRating)) filter.rating = { $gte: +minRating };

  const sorts = { low: { price: 1 }, high: { price: -1 }, rating: { rating: -1 }, new: { createdAt: -1 } };
  const order = sorts[sort] || { createdAt: 1, _id: 1 };

  const [products, total] = await Promise.all([
    Product.find(filter).sort(order).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json({ products, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}));

// GET /api/products/categories (declared before /:id)
router.get("/categories", asyncHandler(async (req, res) => {
  res.json({ categories: (await Product.distinct("category")).sort() });
}));

// GET /api/products/:id
router.get("/:id", asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, "Product not found");
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError(404, "Product not found");
  res.json({ product });
}));

export default router;

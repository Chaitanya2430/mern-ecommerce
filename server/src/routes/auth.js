import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import { HttpError, asyncHandler, str } from "../utils/httpError.js";

const router = Router();
const EMAIL = /^\S+@\S+\.\S+$/;

const sign = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// POST /api/auth/register: always creates a normal "user". Admins are created via the seed script.
router.post("/register", asyncHandler(async (req, res) => {
  const name = str(req.body.name);
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const errors = {};
  if (!name) errors.name = "Name is required";
  if (!EMAIL.test(email)) errors.email = "Enter a valid email address";
  if (password.length < 6) errors.password = "Password must be at least 6 characters";
  if (Object.keys(errors).length) throw new HttpError(400, "Please fix the highlighted fields", errors);

  if (await User.findOne({ email })) throw new HttpError(409, "An account with this email already exists");
  const user = await User.create({ name, email, password, role: "user" });
  res.status(201).json({ token: sign(user), user: user.toPublic() });
}));

// POST /api/auth/login: returns a token and the role so the client can route Admin vs User
router.post("/login", asyncHandler(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (!email || !password) throw new HttpError(400, "Email and password are required");

  const user = await User.findOne({ email }).select("+password");
  // Same message for unknown email and wrong password, so accounts can't be guessed.
  if (!user || !(await user.checkPassword(password))) throw new HttpError(401, "Incorrect email or password");
  res.json({ token: sign(user), user: user.toPublic() });
}));

// GET /api/auth/me
router.get("/me", protect, (req, res) => res.json({ user: req.user.toPublic() }));

export default router;

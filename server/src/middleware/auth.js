import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { HttpError, asyncHandler } from "../utils/httpError.js";

// 1) Authentication: who is calling?
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new HttpError(401, "Please log in to continue");
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, "Your session has expired. Please log in again");
  }
  const user = await User.findById(payload.id);
  if (!user) throw new HttpError(401, "This account no longer exists");
  req.user = user;
  next();
});

// 2) Authorization: are they allowed to do this?
export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : next(new HttpError(403, "You do not have permission to do this"));

import "dotenv/config";
import mongoose from "mongoose";
import User from "./models/User.js";
import Product from "./models/Product.js";
import Cart from "./models/Cart.js";
import Order from "./models/Order.js";

const products = [
  ["Wireless Earbuds", "Electronics", 1999, 25, 4.4, "#2f5d62", "Bluetooth 5.3 earbuds with 24-hour battery life and a charging case."],
  ["Smart Watch", "Electronics", 3499, 12, 4.2, "#3b4a6b", "Fitness tracking, heart-rate monitor and notifications on your wrist."],
  ["Bluetooth Speaker", "Electronics", 1499, 30, 4.5, "#5a4a78", "Portable water-resistant speaker with deep bass."],
  ["Power Bank 20000mAh", "Electronics", 1299, 40, 4.1, "#4a6670", "Fast-charging power bank with two USB ports."],
  ["Cotton T-Shirt", "Clothing", 499, 100, 4.0, "#b5532f", "Soft everyday crew-neck T-shirt in 100% cotton."],
  ["Denim Jacket", "Clothing", 2299, 15, 4.3, "#2d4a7a", "Classic mid-wash denim jacket with a relaxed fit."],
  ["Running Shoes", "Clothing", 2799, 18, 4.6, "#c0782b", "Lightweight cushioned running shoes with a breathable mesh upper."],
  ["Linen Kurta", "Clothing", 1199, 22, 4.2, "#8a6f47", "Breathable linen kurta for warm days."],
  ["Ceramic Mug Set", "Home", 699, 35, 4.4, "#a8503f", "Set of four glazed ceramic mugs."],
  ["LED Desk Lamp", "Home", 899, 4, 4.3, "#6b7a3a", "Adjustable desk lamp with three brightness levels."],
  ["Cotton Bedsheet", "Home", 1099, 20, 4.1, "#7a5c7a", "Queen-size bedsheet with two pillow covers."],
  ["Wall Clock", "Home", 749, 0, 4.0, "#3f6b55", "Silent-sweep wall clock with a minimalist dial."],
  ["The Pragmatic Programmer", "Books", 899, 50, 4.8, "#8c3b3b", "Classic guide to becoming a better software developer."],
  ["Clean Code", "Books", 799, 45, 4.7, "#375a7f", "A handbook of agile software craftsmanship."],
  ["Atomic Habits", "Books", 449, 60, 4.7, "#a37b1f", "Tiny changes, remarkable results."],
  ["Deep Work", "Books", 499, 3, 4.5, "#4b5563", "Rules for focused success in a distracted world."],
].map(([name, category, price, stock, rating, tone, description]) => ({ name, category, price, stock, rating, tone, description }));

const accounts = [
  { name: "Store Admin", email: "admin@kiraana.com", password: "Admin@123", role: "admin" },
  { name: "Demo User", email: "user@kiraana.com", password: "User@123", role: "user" },
];

await mongoose.connect(process.env.MONGO_URI);
await Promise.all([Product.deleteMany({}), Cart.deleteMany({}), Order.deleteMany({}), User.deleteMany({ email: { $in: accounts.map((a) => a.email) } })]);
await Product.insertMany(products);
for (const a of accounts) await User.create(a);

console.log(`Seeded ${products.length} products.`);
console.log("Admin login: admin@kiraana.com / Admin@123");
console.log("User login:  user@kiraana.com / User@123");
await mongoose.disconnect();

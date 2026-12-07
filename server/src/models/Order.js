import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [
      {
        _id: false,
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name: String,
        price: Number, // price snapshot at purchase time
        qty: Number,
      },
    ],
    shippingAddress: { name: String, phone: String, address: String, city: String, state: String, pin: String },
    paymentMethod: { type: String, enum: ["COD"], default: "COD" },
    subtotal: Number,
    shippingFee: Number,
    tax: Number,
    total: Number,
    status: { type: String, enum: ["placed", "shipped", "delivered", "cancelled", "returned"], default: "placed" },
    deliveredAt: Date,
    returnStatus: { type: String, enum: ["none", "requested", "approved", "rejected"], default: "none" },
    returnReason: String,
    returnRequestedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);

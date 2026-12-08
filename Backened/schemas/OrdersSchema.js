const { Schema } = require("mongoose");

const OrdersSchema = new Schema(
  {
    userId: { type: String, default: "default" },
    name: { type: String, required: true },
    qty: { type: Number, required: true },
    price: { type: Number, required: true },
    mode: { type: String, enum: ["BUY", "SELL"], required: true },
    product: { type: String, enum: ["CNC", "MIS"], default: "CNC" },
    orderType: { type: String, enum: ["MARKET", "LIMIT"], default: "MARKET" },
    status: {
      type: String,
      enum: ["EXECUTED", "OPEN", "CANCELLED"],
      default: "EXECUTED",
    },
  },
  { timestamps: true }
);

module.exports = { OrdersSchema };

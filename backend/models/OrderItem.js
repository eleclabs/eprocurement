// models/OrderItem.js

const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema({

  od_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Order",
    required: true
  },

  pd_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true
  },

  od_qty: {
    type: Number,
    required: true,
    default: 1
  }

}, {
  timestamps: true
});

module.exports = mongoose.model("OrderItem", OrderItemSchema);


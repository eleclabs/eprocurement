// models/Order.js

const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema({

  od_id: {
    type: Number,
    unique: true
  },

  pr_id: {
    type: String
  },

  po_id: {
    type: String
  },

  cost_center: {
    cost_id: String,
    cost_name: String,
    cost_company: String
  },

  requester_id: {
    type: String,
  },

  approver_id: {
    type: String,
  },

  order_date: {
    created: Date,
    approved: Date,
    shipped: Date,
    opened: Date,
    received: Date,
    completed: Date,
    last_update: Date,
    cancled: Date
  },

  shipping: {
    first_name: String,
    last_name: String,
    email: String,
    address: String,
    phone: String,
    postal_code: String,
    shipping_cost: Number
  },

  payment: {
    option: String,
    first_name: String,
    last_name: String,
    email: String,
    address: String,
    phone: String,
    postal_code: String
  },

order_items: [{
    od_id: { type: mongoose.Schema.Types.ObjectId, required: true },
    pd_id: { type: mongoose.Schema.Types.ObjectId, required: true },
    od_qty: { type: Number, required: true, default: 1 }
  }],
  
  memo: String,
  comment: String,

  od_status: {
    type: String,
    enum: [
      "New",
      "Approved",
      "Shipped",
      "Completed",
      "Cancelled",
      "Not Approved",
      "Opened",
      "Received"
    ],
    default: "New"
  }

}, {
  timestamps: true
});

module.exports = mongoose.model("Order", OrderSchema);
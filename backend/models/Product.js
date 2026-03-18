// models/Product.js

const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema({

  pd_id: {
    type: Number,
    required: true,
    unique: true
  },

  cat_id: {
    type: String,
    required: true
  },

  pd_name: {
    type: String,
    required: true,
    maxlength: 100
  },

  pd_description: {
    type: String
  },

  pd_price: {
    type: Number,
    required: true
  },

  pd_qty: {
    type: Number,
    default: 0
  },

  pd_image:  [{
    id: { type: String },
    url: { type: String },
    caption: { type: String },
  }], // Array of { id, url, caption, created_at },

  pd_thumbnail: {
    type: String
  },

  pd_date: {
    type: Date,
    default: Date.now
  },

  pd_last_update: {
    type: Date,
    default: Date.now
  }

}, { timestamps: true });

module.exports = mongoose.model("Product", ProductSchema);
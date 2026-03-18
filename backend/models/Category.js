// models/Category.js

const mongoose = require("mongoose");

const CategorySchema = new mongoose.Schema({

  cat_name: {
    type: String,
    required: true
  },

  cat_description: {
    type: String
  },

  cat_image: {
    type: String
  },

  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    default: null
  },

  level: {
    type: Number,
    enum: [1,2],
    default: 1
  }

}, {
  timestamps: true
});

module.exports = mongoose.model("Category", CategorySchema);


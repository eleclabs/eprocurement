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

// Virtual for children categories
CategorySchema.virtual('children', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'parent'
});

// Set virtuals to be included in JSON
CategorySchema.set('toJSON', { virtuals: true });
CategorySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model("Category", CategorySchema);


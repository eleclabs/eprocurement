// models/Category.js

const mongoose = require("mongoose");

const CategorySchema = new mongoose.Schema({
    cat_id: {
        type: Number,
        required: true,
        unique: true
    },

    cat_parent_id: {
        type: Number,
        default: null
    },

    cat_name: {
        type: String,
        required: true,
        maxlength: 50
    },

    cat_description: {
        type: String,
        maxlength: 200
    },

    cat_image: {
        type: String
    }

}, { timestamps: true });

module.exports = mongoose.model("Category", CategorySchema);
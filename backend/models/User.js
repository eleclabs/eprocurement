// models/User.js

const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({

    user_email: {
        type: String,
        required: true,
        unique: true
    },

    user_password: {
        type: String,
        required: true
    },

    user_role: {
        type: String,
        enum: ["requester", "approver", "admin"],
        default: "requester"
    },

    access_level: {
        type: Number,
        default: 1
    },

    user_first_name: {
        type: String,
        maxlength: 50
    },

    user_last_name: {
        type: String,
        maxlength: 50
    },

    user_phone: {
        type: String
    },

    user_address: {
        type: String
    },

    user_postal_code: {
        type: String
    },

    user_regdate: {
        type: Date,
        default: Date.now
    },

    user_last_login: {
        type: Date
    },

    avatar: {
        url: String,
        public_id: String
    },

    emailVerified: {
        type: Boolean,
        default: false
    },

    verifyToken: String

}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);
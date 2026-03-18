// models/Cost.js

const mongoose = require("mongoose");

const CostCenterSchema = new mongoose.Schema({

  cost_id: {
    type: String,
    required: true
  },

  cost_name: {
    type: String,
    required: true
  },

  cost_company: {
    type: String
  },

  requester_id: {
    type: String
  },

  approver_id: {
    type: String
  },

  cost_address: {
    type: String
  },

  cost_city: {
    type: String
  },

  cost_state: {
    type: String
  },

  cost_postal_code: {
    type: String
  },

  cost_phone: {
    type: String
  },

  cost_email: {
    type: String
  },

  cost_status: {
    type: String,
    default: "active"
  }

}, { timestamps: true });

module.exports = mongoose.model("CostCenter", CostCenterSchema);
// controllers/costCenter.controller.js
const CostCenter = require("../models/CostCenter");
const Order = require("../models/Order");

// ================= COST CENTER CRUD =================

// --- 1. สร้างศูนย์ต้นทุน (Create) ---
exports.createCostCenter = async (req, res) => {
  const {
    cost_id,
    cost_name,
    cost_company,
    requester_id,
    approver_id,
    cost_address,
    cost_postal_code,
    cost_phone,
    cost_status,
  } = req.body;

  // Validate required fields
  if (!cost_id || cost_id.trim() === "") {
    return res.status(400).json({ msg: "Cost center ID is required" });
  }

  if (!cost_name || cost_name.trim() === "") {
    return res.status(400).json({ msg: "Cost center name is required" });
  }

  // Check for duplicate cost center ID
  const existingCostCenter = await CostCenter.findOne({
    cost_id: { $regex: new RegExp("^" + cost_id.trim() + "$", "i") },
  });

  if (existingCostCenter) {
    return res.status(400).json({ msg: "Cost center ID already exists" });
  }

  const costCenter = await CostCenter.create({
    cost_id: cost_id.trim(),
    cost_name: cost_name.trim(),
    cost_company: cost_company?.trim() || "",
    requester_id: requester_id?.trim() || "",
    approver_id: approver_id?.trim() || "",
    cost_address: cost_address?.trim() || "",
    cost_postal_code: cost_postal_code?.trim() || "",
    cost_phone: cost_phone?.trim() || "",
    cost_status: cost_status || "active",
  });

  res.json(costCenter);
};

// --- 2. ดึงรายการศูนย์ต้นทุน (Read List) ---
exports.getCostCenterList = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const search = req.query.search;
  const status = req.query.status;
  const company = req.query.company;

  // Build query
  const query = {};

  if (search) {
    query.$or = [
      { cost_id: { $regex: search, $options: "i" } },
      { cost_name: { $regex: search, $options: "i" } },
      { cost_company: { $regex: search, $options: "i" } },
    ];
  }

  if (status) {
    query.cost_status = status;
  }

  if (company) {
    query.cost_company = { $regex: company, $options: "i" };
  }

  const costCenters = await CostCenter.find(query)
    .sort({ cost_name: 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await CostCenter.countDocuments(query);

  res.json({
    cost_centers: costCenters,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
};

// --- 3. ดึงรายละเอียดศูนย์ต้นทุน (Read Detail) ---
exports.getCostCenterDetail = async (req, res) => {
  const costCenter = await CostCenter.findById(req.params.id);

  if (!costCenter) {
    return res.status(404).json({ msg: "Cost center not found" });
  }

  // Count orders for this cost center
  const orderCount = await Order.countDocuments({
    "cost_center.cost_id": costCenter.cost_id,
  });

  const costCenterWithStats = {
    ...costCenter.toObject(),
    order_count: orderCount,
  };

  res.json(costCenterWithStats);
};

// --- 4. แก้ไขข้อมูลศูนย์ต้นทุน (Update) ---
exports.editCostCenter = async (req, res) => {
  const {
    cost_id,
    cost_name,
    cost_company,
    requester_id,
    approver_id,
    cost_address,
    cost_postal_code,
    cost_phone,
    cost_status,
  } = req.body;

  const costCenter = await CostCenter.findById(req.params.id);
  if (!costCenter) {
    return res.status(404).json({ msg: "Cost center not found" });
  }

  // Validate required fields if provided
  if (cost_id && cost_id.trim() === "") {
    return res.status(400).json({ msg: "Cost center ID cannot be empty" });
  }

  if (cost_name && cost_name.trim() === "") {
    return res.status(400).json({ msg: "Cost center name cannot be empty" });
  }

  // Check for duplicate ID (excluding current cost center)
  if (cost_id && cost_id !== costCenter.cost_id) {
    const existingCostCenter = await CostCenter.findOne({
      cost_id: { $regex: new RegExp("^" + cost_id.trim() + "$", "i") },
      _id: { $ne: req.params.id },
    });
    if (existingCostCenter) {
      return res.status(400).json({ msg: "Cost center ID already exists" });
    }
  }

  let data = { ...req.body };

  if (cost_id) {
    data.cost_id = cost_id.trim();
  }

  if (cost_name) {
    data.cost_name = cost_name.trim();
  }

  if (cost_company !== undefined) {
    data.cost_company = cost_company?.trim() || "";
  }

  if (requester_id !== undefined) {
    data.requester_id = requester_id?.trim() || "";
  }

  if (approver_id !== undefined) {
    data.approver_id = approver_id?.trim() || "";
  }

  if (cost_address !== undefined) {
    data.cost_address = cost_address?.trim() || "";
  }

  if (cost_postal_code !== undefined) {
    data.cost_postal_code = cost_postal_code?.trim() || "";
  }

  if (cost_phone !== undefined) {
    data.cost_phone = cost_phone?.trim() || "";
  }

  const result = await CostCenter.findByIdAndUpdate(req.params.id, data, {
    new: true,
  });

  res.json(result);
};

// --- 5. ลบศูนย์ต้นทุน (Delete) ---
exports.deleteCostCenter = async (req, res) => {
  const costCenter = await CostCenter.findById(req.params.id);
  if (!costCenter) {
    return res.status(404).json({ msg: "Cost center not found" });
  }

  // Check if cost center has orders
  const orderCount = await Order.countDocuments({
    "cost_center.cost_id": costCenter.cost_id,
  });

  if (orderCount > 0) {
    return res.status(400).json({
      msg: `Cannot delete cost center with ${orderCount} orders. Consider deactivating instead.`,
    });
  }

  await CostCenter.findByIdAndDelete(req.params.id);
  res.json({ msg: "Cost center deleted successfully" });
};

// ================= COST CENTER STATUS =================

exports.activateCostCenter = async (req, res) => {
  const costCenter = await CostCenter.findById(req.params.id);
  if (!costCenter) {
    return res.status(404).json({ msg: "Cost center not found" });
  }

  await CostCenter.findByIdAndUpdate(req.params.id, {
    cost_status: "active",
  });

  res.json({ msg: "Cost center activated successfully" });
};

exports.deactivateCostCenter = async (req, res) => {
  const costCenter = await CostCenter.findById(req.params.id);
  if (!costCenter) {
    return res.status(404).json({ msg: "Cost center not found" });
  }

  await CostCenter.findByIdAndUpdate(req.params.id, {
    cost_status: "inactive",
  });

  res.json({ msg: "Cost center deactivated successfully" });
};

// ================= COST CENTER STATS =================

exports.getCostCenterStats = async (req, res) => {
  const totalCostCenters = await CostCenter.countDocuments();
  const activeCostCenters = await CostCenter.countDocuments({
    cost_status: "active",
  });
  const inactiveCostCenters = await CostCenter.countDocuments({
    cost_status: "inactive",
  });

  res.json({
    total: totalCostCenters,
    active: activeCostCenters,
    inactive: inactiveCostCenters,
  });
};

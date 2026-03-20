const Order = require("../models/Order");
const Product = require("../models/Product");

// --- Helpers ---
const validateOrderItems = (items) => {
  if (!Array.isArray(items) || items.length === 0) return "Order items are required";
  const isValid = items.every(item => item.pd_id && item.od_qty > 0);
  return isValid ? null : "Invalid order item data";
};

const getNextOrderId = async () => {
  const lastOrder = await Order.findOne().sort({ od_id: -1 }).select('od_id');
  return lastOrder ? lastOrder.od_id + 1 : 1;
};

// --- Controllers ---

exports.createOrder = async (req, res) => {
  const { requester_id, order_items } = req.body;

  // Early Returns for Validation
  if (!requester_id) return res.status(400).json({ msg: "Requester ID is required" });
  
  const errorMsg = validateOrderItems(order_items);
  if (errorMsg) return res.status(400).json({ msg: errorMsg });

  // Data Preparation
  const od_id = await getNextOrderId();
  const orderData = {
    ...req.body,
    od_id,
    order_date: { created: new Date() }
  };

  const order = await Order.create(orderData);
  const populated = await order.populate('order_items.pd_id', 'pd_name pd_price pd_image');
  
  res.status(201).json(populated);
};

exports.getOrderList = async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const query = status ? { od_status: status } : {};

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate('order_items.pd_id', 'pd_name pd_price pd_image')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    Order.countDocuments(query)
  ]);

  res.json({
    orders,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  });
};

exports.getOrderDetail = async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('order_items.pd_id', 'pd_name pd_price pd_image pd_description')
    .populate('requester_id approver_id', 'name email');

  if (!order) return res.status(404).json({ msg: "Order not found" });

  // Logic: Calculate total (ใช้ reduce แบบบรรทัดเดียว)
  const total_amount = order.order_items.reduce((sum, item) => 
    sum + (item.od_qty * (item.pd_id?.pd_price || 0)), 0
  );

  res.json({ ...order.toObject(), total_amount });
};

exports.editOrder = async (req, res) => {
  const { id } = req.params;
  const { order_items, od_status } = req.body;

  const order = await Order.findById(id);
  if (!order) return res.status(404).json({ msg: "Order not found" });

  // Validate items only if they are being updated
  if (order_items) {
    const errorMsg = validateOrderItems(order_items);
    if (errorMsg) return res.status(400).json({ msg: errorMsg });
  }

  // Update logic with dynamic date keys
  const updateData = {
    ...req.body,
    'order_date.last_update': new Date()
  };

  if (od_status) {
    updateData[`order_date.${od_status.toLowerCase()}`] = new Date();
  }

  const result = await Order.findByIdAndUpdate(id, updateData, { new: true })
    .populate('order_items.pd_id', 'pd_name pd_price pd_image');

  res.json(result);
};

exports.deleteOrder = async (req, res) => {
  const { id } = req.params;
  const order = await Order.findById(id);

  if (!order) return res.status(404).json({ msg: "Order not found" });

  // Business Logic: Check status before cancel
  const nonCancellable = ['Approved', 'Shipped', 'Completed'];
  if (nonCancellable.includes(order.od_status)) {
    return res.status(400).json({ msg: `Cannot cancel order in ${order.od_status} status` });
  }

  // Perform Soft Delete (Cancellation)
  await Order.findByIdAndUpdate(id, {
    od_status: 'Cancelled',
    'order_date.cancelled': new Date(), // แก้คำสะกดจาก "cancled" เป็น "cancelled"
    'order_date.last_update': new Date()
  });

  res.json({ msg: "Order cancelled successfully" });
};
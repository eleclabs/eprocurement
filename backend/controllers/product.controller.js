const Product = require("../models/Product");
const Category = require("../models/Category");
const Order = require("../models/Order"); 
const cloudinary = require("../config/cloudinary");

// --- Helpers ---

const checkDuplicateProductName = async (name, excludeId = null) => {
  const query = { pd_name: { $regex: new RegExp(`^${name.trim()}$`, 'i') } };
  if (excludeId) query._id = { $ne: excludeId };
  return await Product.findOne(query);
};

// --- Controllers ---

exports.createProduct = async (req, res) => {
  const { pd_name, pd_price, cat_id, pd_qty, pd_image, pd_description } = req.body;

  // 1. Validation
  if (!pd_name?.trim()) return res.status(400).json({ msg: "Product name is required" });
  if (!pd_price || pd_price <= 0) return res.status(400).json({ msg: "Price must be > 0" });
  if (pd_qty < 0) return res.status(400).json({ msg: "Quantity cannot be negative" });
  
  const category = await Category.findById(cat_id);
  if (!category) return res.status(400).json({ msg: "Category not found" });

  if (await checkDuplicateProductName(pd_name)) 
    return res.status(400).json({ msg: "Product name already exists" });

  // 2. Process Data
  const image = await cloudinary.uploader.upload(pd_image, { folder: "products" });
  
  const product = await Product.create({
    ...req.body,
    pd_name: pd_name.trim(),
    pd_description: pd_description?.trim() || '',
    pd_price: parseFloat(pd_price),
    pd_qty: parseInt(pd_qty),
    pd_image: image.secure_url
  });

  res.status(201).json(await product.populate('cat_id', 'cat_name'));
};

exports.getProductList = async (req, res) => {
  const { page = 1, limit = 10, search, cat_id, min_price, max_price, in_stock } = req.query;
  const skip = (page - 1) * limit;

  // Build Query Object
  const query = {};
  if (search) {
    query.$or = [
      { pd_name: { $regex: search, $options: 'i' } },
      { pd_description: { $regex: search, $options: 'i' } }
    ];
  }
  if (cat_id) query.cat_id = cat_id;
  if (in_stock === 'true') query.pd_qty = { $gt: 0 };
  
  // Price Filter
  if (min_price || max_price) {
    query.pd_price = {};
    if (min_price) query.pd_price.$gte = parseFloat(min_price);
    if (max_price) query.pd_price.$lte = parseFloat(max_price);
  }

  const [products, total] = await Promise.all([
    Product.find(query).populate('cat_id', 'cat_name').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Product.countDocuments(query)
  ]);

  res.json({
    products,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) }
  });
};

exports.getProductDetail = async (req, res) => {
  const product = await Product.findById(req.params.id).populate('cat_id', 'cat_name cat_description');
  if (!product) return res.status(404).json({ msg: "Product not found" });

  const related_products = await Product.find({
    cat_id: product.cat_id._id,
    _id: { $ne: product._id }
  }).populate('cat_id', 'cat_name').limit(5);

  res.json({ ...product.toObject(), related_products });
};

exports.editProduct = async (req, res) => {
  const { id } = req.params;
  const { pd_name, pd_price, pd_qty, cat_id, pd_image, pd_description } = req.body;

  const product = await Product.findById(id);
  if (!product) return res.status(404).json({ msg: "Product not found" });

  // 1. Validation Logic
  if (pd_name !== undefined && !pd_name.trim()) return res.status(400).json({ msg: "Name cannot be empty" });
  if (pd_price !== undefined && pd_price <= 0) return res.status(400).json({ msg: "Price must be > 0" });
  if (pd_qty !== undefined && pd_qty < 0) return res.status(400).json({ msg: "Qty cannot be negative" });

  if (pd_name && pd_name !== product.pd_name) {
    if (await checkDuplicateProductName(pd_name, id))
      return res.status(400).json({ msg: "Product name already exists" });
  }

  // 2. Data Mapping
  const updateData = { ...req.body, pd_last_update: Date.now() };
  
  if (pd_image) updateData.pd_image = await uploadImage(pd_image, "products");
  if (pd_name) updateData.pd_name = pd_name.trim();
  if (pd_description !== undefined) updateData.pd_description = pd_description.trim();
  if (pd_price) updateData.pd_price = parseFloat(pd_price);
  if (pd_qty !== undefined) updateData.pd_qty = parseInt(pd_qty);

  const result = await Product.findByIdAndUpdate(id, updateData, { new: true }).populate('cat_id', 'cat_name');
  res.json(result);
};

exports.deleteProduct = async (req, res) => {
  const { id } = req.params;
  const product = await Product.findById(id);
  if (!product) return res.status(404).json({ msg: "Product not found" });

  const orderCount = await Order.countDocuments({ 'order_items.pd_id': id });
  if (orderCount > 0) {
    return res.status(400).json({ msg: `Cannot delete: Product is in ${orderCount} orders.` });
  }

  await Product.findByIdAndDelete(id);
  res.json({ msg: "Product deleted successfully" });
};
// controllers/category.controller.js

const Category = require("../models/Category");
const Product = require("../models/Product");
const cloudinary = require("../config/cloudinary");

const uploadImage = async (imageData, folder) => {
  if (!imageData) return null;
  const result = await cloudinary.uploader.upload(imageData, { folder });
  return result.secure_url;
};

// --- 1. สร้างหมวดหมู่ (Create) ---
exports.createCategory = async (req, res) => {
  const { cat_name, cat_description, cat_image, parent } = req.body;

  if (!cat_name || cat_name.trim() === "") {
    return res.status(400).json({ msg: "กรุณาระบุชื่อหมวดหมู่" });
  }


  const existingCategory = await Category.findOne({
    cat_name: { $regex: new RegExp("^" + cat_name.trim() + "$", "i") },
  });
  
  if (existingCategory) {
    return res.status(400).json({ msg: "ชื่อหมวดหมู่นี้มีอยู่แล้ว" });
  }

  const image = await uploadImage(cat_image, "categories");

  const category = await Category.create({
    cat_name: cat_name.trim(),
    cat_description: cat_description?.trim() || "",
    cat_image: image,
    parent: parent || null,
  });

 
  const populatedCategory = await Category.findById(category._id).populate("parent");
  
  res.json(populatedCategory);
};

// --- 2. ดึงรายการหมวดหมู่ทั้งหมด (Read List) ---
exports.getCategoryList = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const search = req.query.search;
  const parent = req.query.parent;


  const query = {};

  if (search) {
    query.cat_name = { $regex: search, $options: "i" };
  }

  if (parent !== undefined) {
    query.parent = parent === "null" ? null : parent;
  }

  const categories = await Category.find(query)
    .populate("parent")
    .sort({ cat_name: 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Category.countDocuments(query);

  res.json({
    categories,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
};

// --- 3. ดึงรายละเอียดหมวดหมู่เดี่ยวๆ (Read Detail) ---
exports.getCategoryDetail = async (req, res) => {
  const category = await Category.findById(req.params.id)
    .populate("parent")
    .populate({ path: "children", populate: { path: "children" } });

  if (!category) {
    return res.status(404).json({ msg: "ไม่พบหมวดหมู่" });
  }

  const productCount = await Product.countDocuments({ cat_id: req.params.id });

  const categoryWithStats = {
    ...category.toObject(),
    product_count: productCount,
  };

  res.json(categoryWithStats);
};

// --- 4. แก้ไขข้อมูลหมวดหมู่ (Update) ---
exports.editCategory = async (req, res) => {
  const { cat_name, cat_description, cat_image, parent } = req.body;

  const category = await Category.findById(req.params.id);
  if (!category) {
    return res.status(404).json({ msg: "ไม่พบหมวดหมู่" });
  }

  if (cat_name && cat_name.trim() === "") {
    return res.status(400).json({ msg: "ชื่อหมวดหมู่ไม่สามารถว่างได้" });
  }

  if (cat_name && cat_name !== category.cat_name) {
    const existingCategory = await Category.findOne({
      cat_name: { $regex: new RegExp("^" + cat_name.trim() + "$", "i") },
      _id: { $ne: req.params.id },
    });

    if (existingCategory) {
      return res.status(400).json({ msg: "ชื่อหมวดหมู่นี้มีอยู่แล้ว" });
    }
  }

  let data = { ...req.body };

  if (cat_image) {
    data.cat_image = await uploadImage(cat_image, "categories");
  }

  if (cat_name) {
    data.cat_name = cat_name.trim();
  }

  if (cat_description !== undefined) {
    data.cat_description = cat_description?.trim() || "";
  }

  const result = await Category.findByIdAndUpdate(req.params.id, data, {
    new: true,
  }).populate("parent");

  res.json(result);
};

// --- 5. ลบหมวดหมู่ (Delete with Cascade) ---
exports.deleteCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return res.status(404).json({ msg: "ไม่พบหมวดหมู่" });
  }

  // 1. หา subcategories ทั้งหมด (recursive)
  const getAllChildIds = async (parentId) => {
    const children = await Category.find({ parent: parentId });
    let allIds = children.map(child => child._id.toString());
    
    for (const child of children) {
      const grandChildren = await getAllChildIds(child._id);
      allIds = allIds.concat(grandChildren);
    }
    
    return allIds;
  };

  const childIds = await getAllChildIds(req.params.id);
  const allCategoryIds = [req.params.id, ...childIds];

  // 2. อัปเดตสินค้าให้ cat_id เป็น null
  await Product.updateMany(
    { cat_id: { $in: allCategoryIds } },
    { cat_id: null }
  );

  // 3. ลบ subcategories ทั้งหมด
  await Category.deleteMany({ _id: { $in: childIds } });

  // 4. ลบ category หลัก
  await Category.findByIdAndDelete(req.params.id);

  res.json({ 
    msg: "ลบหมวดหมู่และหมวดหมู่ย่อยทั้งหมดสำเร็จแล้ว",
    deleted_categories: allCategoryIds.length,
    affected_products: await Product.countDocuments({ cat_id: null })
  });
};

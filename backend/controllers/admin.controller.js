const User = require("../models/User")
const Category = require("../models/Category")
const Product = require("../models/Product")
const Order = require("../models/Order")
const cloudinary = require("../config/cloudinary")

const uploadImage = async (image, folder) => {
  if (!image) return ""

  const res = await cloudinary.uploader.upload(image, { folder })
  return res.secure_url
}

// ================= USER =================
exports.users = async (req, res) => {
  const page = parseInt(req.query.page) || 1
  const limit = parseInt(req.query.limit) || 10
  const search = req.query.search
  
  // Build query
  const query = {}
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ]
  }
  
  const users = await User.find(query)
    .select('-password') // Exclude password
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
  
  const total = await User.countDocuments(query)
  
  res.json({
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  })
}

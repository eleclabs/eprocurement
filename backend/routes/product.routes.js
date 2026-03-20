// routes/product.routes.js

const express = require("express")
const router = express.Router()

const productController = require("../controllers/product.controller")

// ================= PRODUCT CRUD =================
router.post("/", productController.createProduct)
router.get("/", productController.getProductList)
router.get("/:id", productController.getProductDetail)
router.put("/:id", productController.editProduct)
router.delete("/:id", productController.deleteProduct)

module.exports = router

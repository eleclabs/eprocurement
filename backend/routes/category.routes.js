// routes/category.routes.js

const express = require("express")
const router = express.Router()

const categoryController = require("../controllers/category.controller")

// ================= CATEGORY CRUD =================
router.post("/categories", categoryController.createCategory)
router.get("/categories", categoryController.getCategoryList)
router.get("/categories/:id", categoryController.getCategoryDetail)
router.put("/categories/:id", categoryController.editCategory)
router.delete("/categories/:id", categoryController.deleteCategory)

module.exports = router
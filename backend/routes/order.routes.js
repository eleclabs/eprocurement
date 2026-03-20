// routes/order.routes.js

const express = require("express")
const router = express.Router()

const orderController = require("../controllers/order.controller")

// ================= ORDER CRUD =================
router.post("/", orderController.createOrder)
router.get("/", orderController.getOrderList)
router.get("/:id", orderController.getOrderDetail)
router.put("/:id", orderController.editOrder)
router.delete("/:id", orderController.deleteOrder)


module.exports = router

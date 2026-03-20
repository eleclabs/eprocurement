// routes/costCenter.routes.js

const express = require("express")
const router = express.Router()

const costCenterController = require("../controllers/costCenter.controller")

// ================= COST CENTER CRUD =================
router.post("/cost-centers", costCenterController.createCostCenter)
router.get("/cost-centers", costCenterController.getCostCenterList)
router.get("/cost-centers/:id", costCenterController.getCostCenterDetail)
router.put("/cost-centers/:id", costCenterController.editCostCenter)
router.delete("/cost-centers/:id", costCenterController.deleteCostCenter)

// ================= COST CENTER STATUS =================
router.put("/cost-centers/:id/activate", costCenterController.activateCostCenter)
router.put("/cost-centers/:id/deactivate", costCenterController.deactivateCostCenter)

// ================= COST CENTER STATS =================
router.get("/cost-centers/stats", costCenterController.getCostCenterStats)

module.exports = router

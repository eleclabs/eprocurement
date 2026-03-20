require("dotenv").config()

const express = require("express")
const cors = require("cors")

// ✅ DB
const connectDB = require("./config/db")

// ✅ Routes
const authRoutes = require("./routes/auth.routes")
const userRoutes = require("./routes/user.routes")
const adminRoutes = require("./routes/admin.routes")
const categoryRoutes = require("./routes/category.routes")
const costCenterRoutes = require("./routes/costCenter.routes")
const orderRoutes = require("./routes/order.routes")
const productRoutes = require("./routes/product.routes")

const app = express()
const PORT = process.env.PORT || 8000

connectDB()

app.use(cors())

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// ✅ Routes
app.use("/api/auth", authRoutes)
app.use("/api/user", userRoutes)
app.use("/api/admin", adminRoutes)
app.use("/api/categories", categoryRoutes)
app.use("/api/cost-centers", costCenterRoutes)
app.use("/api/orders", orderRoutes)
app.use("/api/products", productRoutes)

app.use(express.static('public'))

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
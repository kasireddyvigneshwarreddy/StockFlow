
require("dotenv").config();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET === "replace-with-a-long-random-secret") {
  throw new Error("JWT_SECRET must be configured with a random value of at least 32 characters.");
}

const express = require("express");
const cors = require("cors");
const requestId = require("./src/middleware/requestId");
const { errorHandler } = require("./src/middleware/errorHandler");
const validateJsonObjectBody = require("./src/middleware/validateJsonObjectBody");
const { createShutdownHandler } = require("./src/utils/shutdown");
const prisma = require("./src/config/prisma");

const productRoutes = require("./src/routes/productRoutes");
const supplierRoutes = require("./src/routes/supplierRoutes");
const purchaseRoutes = require("./src/routes/purchaseRoutes");
const saleRoutes = require("./src/routes/saleRoutes");
const stockRoutes = require("./src/routes/stockRoutes");
const authRoutes = require("./src/routes/authRoutes");
const dashboardRoutes = require("./src/routes/dashboardRoutes");

const app = express();
app.use(requestId);

const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((origin) => origin.trim()).filter(Boolean)
  : ["http://localhost:5173", "http://localhost:5174"];

app.use(cors({ origin: allowedOrigins }));

app.use(express.json({ limit: "1mb" }));
app.use(validateJsonObjectBody);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.get("/", (req, res) => {
  res.json({ success: true, message: "Welcome to StockFlow API" });
});

app.get("/api/health", async (req, res) => {
  let database = "disconnected";

  try {
    await prisma.$queryRaw`SELECT 1`;
    database = "connected";
  } catch {
    // Keep the health endpoint available while SQLite is unavailable.
  }

  res.json({
    success: true,
    server: "running",
    database,
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/ready", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({
      success: true,
      ready: true,
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(503).json({
      success: false,
      ready: false,
      database: "disconnected",
      timestamp: new Date().toISOString(),
    });
  }
});

app.use("/api/products", productRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/stock", stockRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`StockFlow API running on port ${PORT}`);
});

const shutdown = createShutdownHandler({ server, prisma });

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

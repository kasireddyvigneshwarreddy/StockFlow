
const { randomUUID } = require("crypto");
const prisma = require("../config/prisma");
const { isPaymentStatus, isInitialPaymentStatus } = require("../utils/paymentStatus");

exports.getSales = async (req, res) => {
  const sales = await prisma.sale.findMany({
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, data: sales });
};

exports.createSale = async (req, res) => {
  const {
    customerName,
    customerPhone,
    productId,
    quantity,
    unitPrice,
    paymentStatus = "Paid",
  } = req.body;

  if (typeof customerName !== "string" || !customerName.trim() ||
      !/^\d{10}$/.test(customerPhone || "") ||
      typeof productId !== "string" || !productId.trim() ||
      !Number.isSafeInteger(quantity) || quantity <= 0 ||
      !Number.isFinite(Number(unitPrice)) || Number(unitPrice) <= 0 ||
      !isInitialPaymentStatus(paymentStatus)) {
    return res.status(400).json({ success: false, message: "Invalid sales details" });
  }

  const result = await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: productId } });

    if (!product) {
      throw Object.assign(new Error("Product not found"), { status: 404 });
    }

    if (product.stock < Number(quantity)) {
      throw Object.assign(new Error("Insufficient stock"), { status: 400 });
    }

    const stockUpdate = await tx.product.updateMany({
      where: {
        id: productId,
        stock: { equals: product.stock, gte: Number(quantity) },
      },
      data: { stock: { decrement: Number(quantity) } },
    });

    if (stockUpdate.count !== 1) {
      throw Object.assign(
        new Error("Stock changed during this sale. Refresh and try again."),
        { status: 409 }
      );
    }

    const updated = await tx.product.findUnique({ where: { id: productId } });

    const sale = await tx.sale.create({
      data: {
        saleCode: `SAL-${randomUUID().slice(0, 8).toUpperCase()}`,
        customerName: customerName.trim(),
        customerPhone,
        productId,
        quantity,
        unitPrice: Number(unitPrice),
        totalAmount: quantity * Number(unitPrice),
        paymentStatus,
      },
    });

    await tx.stockMovement.create({
      data: {
        productId,
        type: "OUT",
        quantity,
        previousStock: product.stock,
        newStock: updated.stock,
        reason: `Sale ${sale.saleCode}`,
      },
    });

    return sale;
  });

  res.status(201).json({ success: true, data: result });
};

exports.updatePaymentStatus = async (req, res) => {
  const { paymentStatus } = req.body;

  if (!isPaymentStatus(paymentStatus)) {
    return res.status(400).json({ success: false, message: "Invalid payment status" });
  }

  try {
    const sale = await prisma.sale.update({
      where: { id: req.params.id },
      data: { paymentStatus },
    });
    return res.json({ success: true, data: sale });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ success: false, message: "Sale not found" });
    }
    throw error;
  }
};


const prisma = require("../config/prisma");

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

  if (!customerName?.trim() || !/^\d{10}$/.test(customerPhone || "") ||
      !productId ||
      !Number.isInteger(Number(quantity)) || Number(quantity) <= 0 ||
      !Number.isFinite(Number(unitPrice)) || Number(unitPrice) <= 0 ||
      !["Paid", "Pending"].includes(paymentStatus)) {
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

    const updated = await tx.product.update({
      where: { id: productId },
      data: { stock: { decrement: Number(quantity) } },
    });

    const sale = await tx.sale.create({
      data: {
        saleCode: `SAL-${Date.now()}`,
        customerName: customerName.trim(),
        customerPhone,
        productId,
        quantity: Number(quantity),
        unitPrice: Number(unitPrice),
        totalAmount: Number(quantity) * Number(unitPrice),
        paymentStatus,
      },
    });

    await tx.stockMovement.create({
      data: {
        productId,
        type: "OUT",
        quantity: Number(quantity),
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

  if (!["Paid", "Pending", "Refunded"].includes(paymentStatus)) {
    return res.status(400).json({ success: false, message: "Invalid payment status" });
  }

  const sale = await prisma.sale.update({
    where: { id: req.params.id },
    data: { paymentStatus },
  });

  res.json({ success: true, data: sale });
};


const { randomUUID } = require("crypto");
const prisma = require("../config/prisma");
const { isPaymentStatus, isInitialPaymentStatus } = require("../utils/paymentStatus");
const { canTransitionPaymentStatus } = require("../utils/paymentTransitions");
const { parsePagination } = require("../utils/pagination");
const { buildSaleWhere } = require("../utils/saleFilters");
const { parseDatabaseInteger, parsePositiveAmount, calculateLineTotal } = require("../utils/numericValidation");

exports.getSales = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { where, error } = buildSaleWhere(req.query);

  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  const [sales, total, allTotal, paidRevenue, pendingPayments, paidOrders] = await prisma.$transaction([
    prisma.sale.findMany({
      where,
      include: { product: true },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.sale.count({ where }),
    prisma.sale.count(),
    prisma.sale.aggregate({
      where: { paymentStatus: "Paid" },
      _sum: { totalAmount: true },
    }),
    prisma.sale.count({ where: { paymentStatus: "Pending" } }),
    prisma.sale.count({ where: { paymentStatus: "Paid" } }),
  ]);

  res.json({
    success: true,
    data: sales,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    summary: {
      total: allTotal,
      paidRevenue: paidRevenue._sum.totalAmount || 0,
      pendingPayments,
      paidOrders,
    },
  });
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

  const quantityValue = parseDatabaseInteger(quantity, { min: 1 });
  const unitPriceValue = parsePositiveAmount(unitPrice);
  const totalAmount = quantityValue !== null && unitPriceValue !== null
    ? calculateLineTotal(quantityValue, unitPriceValue)
    : null;

  if (typeof customerName !== "string" || !customerName.trim() || customerName.trim().length > 100 ||
      typeof customerPhone !== "string" || !/^\d{10}$/.test(customerPhone) ||
      typeof productId !== "string" || !productId.trim() ||
      quantityValue === null || unitPriceValue === null || totalAmount === null ||
      !isInitialPaymentStatus(paymentStatus)) {
    return res.status(400).json({ success: false, message: "Invalid sales details" });
  }

  const result = await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: productId } });

    if (!product) {
      throw Object.assign(new Error("Product not found"), { status: 404 });
    }

    if (product.stock < quantityValue) {
      throw Object.assign(new Error("Insufficient stock"), { status: 400 });
    }

    const stockUpdate = await tx.product.updateMany({
      where: {
        id: productId,
        stock: { equals: product.stock, gte: quantityValue },
      },
      data: { stock: { decrement: quantityValue } },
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
        quantity: quantityValue,
        unitPrice: unitPriceValue,
        totalAmount,
        paymentStatus,
      },
    });

    await tx.stockMovement.create({
      data: {
        productId,
        type: "OUT",
        quantity: quantityValue,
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

  const currentSale = await prisma.sale.findUnique({
    where: { id: req.params.id },
  });

  if (!currentSale) {
    return res.status(404).json({ success: false, message: "Sale not found" });
  }

  if (currentSale.paymentStatus === paymentStatus) {
    return res.json({ success: true, data: currentSale });
  }

  if (!canTransitionPaymentStatus(currentSale.paymentStatus, paymentStatus)) {
    return res.status(409).json({
      success: false,
      message: `Cannot change payment from ${currentSale.paymentStatus} to ${paymentStatus}`,
    });
  }

  const update = await prisma.sale.updateMany({
    where: {
      id: currentSale.id,
      paymentStatus: currentSale.paymentStatus,
    },
    data: { paymentStatus },
  });

  if (update.count !== 1) {
    return res.status(409).json({
      success: false,
      message: "Payment status changed during this request. Refresh and try again.",
    });
  }

  const sale = await prisma.sale.findUnique({
    where: { id: currentSale.id },
  });
  return res.json({ success: true, data: sale });
};

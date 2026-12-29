const { randomUUID } = require("crypto");
const prisma = require("../config/prisma");
const { canTransitionPurchaseStatus, isPurchaseStatus } = require("../utils/purchaseTransitions");
const { parsePagination } = require("../utils/pagination");
const { buildPurchaseWhere } = require("../utils/purchaseFilters");
const { receivePurchaseStock } = require("../utils/purchaseReceipt");
const { parseDatabaseInteger, parsePositiveAmount, calculateLineTotal } = require("../utils/numericValidation");

exports.getPurchases = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { where, error } = buildPurchaseWhere(req.query);

  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  const [purchases, total, allTotal, totalValue, pendingOrders, receivedOrders] = await prisma.$transaction([
    prisma.purchase.findMany({
      where,
      include: { supplier: true, product: true },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.purchase.count({ where }),
    prisma.purchase.count(),
    prisma.purchase.aggregate({ _sum: { totalAmount: true } }),
    prisma.purchase.count({ where: { status: { in: ["Pending", "Ordered"] } } }),
    prisma.purchase.count({ where: { status: "Received" } }),
  ]);

  res.json({
    success: true,
    data: purchases,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    summary: {
      total: allTotal,
      totalValue: totalValue._sum.totalAmount || 0,
      pendingOrders,
      receivedOrders,
    },
  });
};

exports.createPurchase = async (req, res) => {
  const { supplierId, productId, quantity, unitPrice, status = "Pending" } = req.body;

  const quantityValue = parseDatabaseInteger(quantity, { min: 1 });
  const unitPriceValue = parsePositiveAmount(unitPrice);
  const totalAmount = quantityValue !== null && unitPriceValue !== null
    ? calculateLineTotal(quantityValue, unitPriceValue)
    : null;

  if (typeof supplierId !== "string" || !supplierId.trim() ||
      typeof productId !== "string" || !productId.trim() ||
      quantityValue === null || unitPriceValue === null || totalAmount === null ||
      !isPurchaseStatus(status)) {
    return res.status(400).json({ success: false, message: "Invalid purchase details" });
  }

  const result = await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: productId } });
    const supplier = await tx.supplier.findUnique({ where: { id: supplierId } });

    if (!product || !supplier) {
      throw Object.assign(new Error("Product or supplier not found"), { status: 404 });
    }

    if (supplier.status !== "Active") {
      throw Object.assign(new Error("Supplier is inactive"), { status: 400 });
    }

    const purchase = await tx.purchase.create({
      data: {
        purchaseCode: `PUR-${randomUUID().slice(0, 8).toUpperCase()}`,
        supplierId,
        productId,
        quantity: quantityValue,
        unitPrice: unitPriceValue,
        totalAmount,
        status,
      },
    });

    if (status === "Received") {
      await receivePurchaseStock(tx, purchase);
    }

    return purchase;
  });

  res.status(201).json({ success: true, data: result });
};

exports.updatePurchaseStatus = async (req, res) => {
  const { status } = req.body;

  if (!isPurchaseStatus(status)) {
    return res.status(400).json({ success: false, message: "Invalid purchase status" });
  }

  const result = await prisma.$transaction(async (tx) => {
    const purchase = await tx.purchase.findUnique({
      where: { id: req.params.id },
    });

    if (!purchase) {
      throw Object.assign(new Error("Purchase not found"), { status: 404 });
    }

    if (purchase.status === status) return purchase;
    if (!canTransitionPurchaseStatus(purchase.status, status)) {
      throw Object.assign(
        new Error(`Cannot change purchase from ${purchase.status} to ${status}`),
        { status: 409 }
      );
    }

    // Compare the previously read status before applying side effects. This
    // prevents two concurrent requests from receiving the same purchase twice.
    const transition = await tx.purchase.updateMany({
      where: { id: purchase.id, status: purchase.status },
      data: { status },
    });

    if (transition.count !== 1) {
      throw Object.assign(
        new Error("Purchase status changed during this request. Refresh and try again."),
        { status: 409 }
      );
    }

    if (status === "Received") {
      await receivePurchaseStock(tx, purchase);
    }

    return tx.purchase.findUnique({ where: { id: purchase.id } });
  });

  res.json({ success: true, data: result });
};


const { randomUUID } = require("crypto");
const prisma = require("../config/prisma");

const ALLOWED_TRANSITIONS = {
  Pending: ["Ordered", "Cancelled"],
  Ordered: ["Received", "Cancelled"],
  Received: [],
  Cancelled: [],
};

exports.getPurchases = async (req, res) => {
  const purchases = await prisma.purchase.findMany({
    include: { supplier: true, product: true },
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, data: purchases });
};

exports.createPurchase = async (req, res) => {
  const { supplierId, productId, quantity, unitPrice, status = "Pending" } = req.body;

  if (!supplierId || !productId ||
      !Number.isInteger(Number(quantity)) || Number(quantity) <= 0 ||
      !Number.isFinite(Number(unitPrice)) || Number(unitPrice) <= 0 ||
      !["Pending", "Ordered", "Received", "Cancelled"].includes(status)) {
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
        quantity: Number(quantity),
        unitPrice: Number(unitPrice),
        totalAmount: Number(quantity) * Number(unitPrice),
        status,
      },
    });

    if (status === "Received") {
      const updated = await tx.product.update({
        where: { id: productId },
        data: { stock: { increment: Number(quantity) } },
      });

      await tx.stockMovement.create({
        data: {
          productId,
          type: "IN",
          quantity: Number(quantity),
          previousStock: product.stock,
          newStock: updated.stock,
          reason: `Purchase ${purchase.purchaseCode}`,
        },
      });
    }

    return purchase;
  });

  res.status(201).json({ success: true, data: result });
};

exports.updatePurchaseStatus = async (req, res) => {
  const { status } = req.body;
  const valid = ["Pending", "Ordered", "Received", "Cancelled"];

  if (!valid.includes(status)) {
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
    if (!ALLOWED_TRANSITIONS[purchase.status]?.includes(status)) {
      throw Object.assign(
        new Error(`Cannot change purchase from ${purchase.status} to ${status}`),
        { status: 409 }
      );
    }

    if (status === "Received") {
      const product = await tx.product.findUnique({
        where: { id: purchase.productId },
      });

      const updated = await tx.product.update({
        where: { id: purchase.productId },
        data: { stock: { increment: purchase.quantity } },
      });

      await tx.stockMovement.create({
        data: {
          productId: product.id,
          type: "IN",
          quantity: purchase.quantity,
          previousStock: product.stock,
          newStock: updated.stock,
          reason: `Purchase ${purchase.purchaseCode}`,
        },
      });
    }

    return tx.purchase.update({
      where: { id: purchase.id },
      data: { status },
    });
  });

  res.json({ success: true, data: result });
};


const prisma = require("../config/prisma");

exports.getStockHistory = async (req, res) => {
  const history = await prisma.stockMovement.findMany({
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });

  res.json({ success: true, data: history });
};

exports.adjustStock = async (req, res) => {
  const { productId, type, quantity, reason } = req.body;

  if (!productId ||
      !["IN", "OUT"].includes(type) ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0 ||
      !reason?.trim()) {
    return res.status(400).json({
      success: false,
      message: "Provide a product, valid movement type, quantity and reason",
    });
  }

  const result = await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw Object.assign(new Error("Product not found"), { status: 404 });
    }

    if (type === "OUT" && product.stock < Number(quantity)) {
      throw Object.assign(new Error("Insufficient stock"), { status: 400 });
    }

    const updated = await tx.product.update({
      where: { id: productId },
      data: {
        stock: {
          [type === "IN" ? "increment" : "decrement"]: Number(quantity),
        },
      },
    });

    const movement = await tx.stockMovement.create({
      data: {
        productId,
        type,
        quantity: Number(quantity),
        previousStock: product.stock,
        newStock: updated.stock,
        reason: reason.trim(),
      },
    });

    return { product: updated, movement };
  });

  res.status(201).json({ success: true, data: result });
};

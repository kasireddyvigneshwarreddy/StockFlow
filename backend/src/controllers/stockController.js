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

  if (
    typeof productId !== "string" ||
    !productId.trim() ||
    !["IN", "OUT"].includes(type) ||
    !Number.isSafeInteger(quantity) ||
    quantity <= 0 ||
    typeof reason !== "string" ||
    !reason.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide a product, valid movement type, positive integer quantity and reason",
    });
  }

  const result = await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw Object.assign(new Error("Product not found"), { status: 404 });
    }

    if (type === "OUT" && product.stock < quantity) {
      throw Object.assign(new Error("Insufficient stock"), { status: 400 });
    }

    // Compare the stock value read above so concurrent adjustments cannot
    // overwrite one another or drive inventory below zero.
    const update = await tx.product.updateMany({
      where: {
        id: productId,
        stock: product.stock,
        ...(type === "OUT" ? { stock: { equals: product.stock, gte: quantity } } : {}),
      },
      data: {
        stock: type === "IN" ? { increment: quantity } : { decrement: quantity },
      },
    });

    if (update.count !== 1) {
      throw Object.assign(
        new Error("Stock changed during this request. Refresh and try again."),
        { status: 409 }
      );
    }

    const updated = await tx.product.findUnique({ where: { id: productId } });

    const movement = await tx.stockMovement.create({
      data: {
        productId,
        type,
        quantity,
        previousStock: product.stock,
        newStock: updated.stock,
        reason: reason.trim(),
      },
    });

    return { product: updated, movement };
  });

  res.status(201).json({ success: true, data: result });
};

const prisma = require("../config/prisma");
const { buildStockMovementWhere } = require("../utils/stockMovementFilters");
const { parsePagination } = require("../utils/pagination");

exports.getStockHistory = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { where, error } = buildStockMovementWhere(req.query);

  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  const [history, total] = await prisma.$transaction([
    prisma.stockMovement.findMany({
      where,
      include: { product: true },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.stockMovement.count({ where }),
  ]);

  res.json({
    success: true,
    data: history,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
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
        stock: type === "OUT"
          ? { equals: product.stock, gte: quantity }
          : product.stock,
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

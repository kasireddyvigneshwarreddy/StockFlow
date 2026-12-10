const prisma = require("../config/prisma");
const { parsePagination } = require("../utils/pagination");

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function handleProductError(error, res) {
  if (error.code === "P2002") {
    return res.status(409).json({
      success: false,
      message: "A product with this product code already exists",
    });
  }

  if (error.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  if (error.code === "P2003" || error.code === "P2014") {
    return res.status(409).json({
      success: false,
      message: "This product is linked to transaction history and cannot be deleted. Deactivate it instead.",
    });
  }

  throw error;
}

exports.getProducts = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
  const stockStatus = typeof req.query.stockStatus === "string" ? req.query.stockStatus : "";
  const where = {};

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { productCode: { contains: search } },
    ];
  }
  if (category) where.category = category;
  if (stockStatus === "available") where.stock = { gte: 10 };
  if (stockStatus === "low") where.stock = { gt: 0, lt: 10 };
  if (stockStatus === "out") where.stock = 0;
  if (stockStatus && !["available", "low", "out"].includes(stockStatus)) {
    return res.status(400).json({ success: false, message: "Invalid stockStatus filter" });
  }

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
};

exports.getProductCategories = async (req, res) => {
  const categories = await prisma.product.findMany({
    distinct: ["category"],
    select: { category: true },
    orderBy: { category: "asc" },
  });

  res.json({ success: true, data: categories.map((item) => item.category) });
};

exports.getProduct = async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { id: req.params.id },
  });

  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  res.json({ success: true, data: product });
};

exports.createProduct = async (req, res) => {
  const { productCode, name, category, price, stock = 0 } = req.body;

  if (
    !isNonEmptyString(productCode) ||
    !isNonEmptyString(name) ||
    !isNonEmptyString(category) ||
    !Number.isFinite(Number(price)) ||
    Number(price) <= 0 ||
    !Number.isInteger(Number(stock)) ||
    Number(stock) < 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide valid product code, name, category, price and stock",
    });
  }

  try {
    const product = await prisma.product.create({
      data: {
        productCode: productCode.trim(),
        name: name.trim(),
        category: category.trim(),
        price: Number(price),
        stock: Number(stock),
      },
    });

    return res.status(201).json({ success: true, data: product });
  } catch (error) {
    return handleProductError(error, res);
  }
};

exports.updateProduct = async (req, res) => {
  const { productCode, name, category, price, stock } = req.body;
  const data = {};

  if (productCode !== undefined) {
    if (!isNonEmptyString(productCode)) {
      return res.status(400).json({ success: false, message: "Invalid product code" });
    }
    data.productCode = productCode.trim();
  }

  if (name !== undefined) {
    if (!isNonEmptyString(name)) {
      return res.status(400).json({ success: false, message: "Invalid product name" });
    }
    data.name = name.trim();
  }

  if (category !== undefined) {
    if (!isNonEmptyString(category)) {
      return res.status(400).json({ success: false, message: "Invalid category" });
    }
    data.category = category.trim();
  }

  if (price !== undefined) {
    if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
      return res.status(400).json({ success: false, message: "Invalid price" });
    }
    data.price = Number(price);
  }

  if (stock !== undefined) {
    if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
      return res.status(400).json({ success: false, message: "Invalid stock" });
    }
    data.stock = Number(stock);
  }

  if (Object.keys(data).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Provide at least one valid product field to update",
    });
  }

  try {
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data,
    });
    return res.json({ success: true, data: product });
  } catch (error) {
    return handleProductError(error, res);
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    return res.json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    return handleProductError(error, res);
  }
};

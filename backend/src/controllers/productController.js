
const prisma = require("../config/prisma");
const { parsePagination } = require("../utils/pagination");
const { buildProductWhere } = require("../utils/productFilters");
const { parseDatabaseInteger, parsePositiveAmount } = require("../utils/numericValidation");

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
  const { where, error } = buildProductWhere(req.query);

  if (error) {
    return res.status(400).json({ success: false, message: error });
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

  const priceValue = parsePositiveAmount(price);
  const stockValue = parseDatabaseInteger(stock, { min: 0 });

  if (
    !isNonEmptyString(productCode) ||
    !isNonEmptyString(name) ||
    !isNonEmptyString(category) ||
    priceValue === null ||
    stockValue === null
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
        price: priceValue,
        stock: stockValue,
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
    const priceValue = parsePositiveAmount(price);
    if (priceValue === null) {
      return res.status(400).json({ success: false, message: "Invalid price" });
    }
    data.price = priceValue;
  }

  if (stock !== undefined) {
    const stockValue = parseDatabaseInteger(stock, { min: 0 });
    if (stockValue === null) {
      return res.status(400).json({ success: false, message: "Invalid stock" });
    }
    data.stock = stockValue;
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

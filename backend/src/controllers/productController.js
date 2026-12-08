
const prisma = require("../config/prisma");

exports.getProducts = async (req, res) => {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, data: products });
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

  if (!productCode || !name || !category ||
      !Number.isFinite(Number(price)) || Number(price) <= 0 ||
      !Number.isInteger(Number(stock)) || Number(stock) < 0) {
    return res.status(400).json({
      success: false,
      message: "Provide valid product code, name, category, price and stock",
    });
  }

  const product = await prisma.product.create({
    data: {
      productCode: productCode.trim(),
      name: name.trim(),
      category: category.trim(),
      price: Number(price),
      stock: Number(stock),
    },
  });

  res.status(201).json({ success: true, data: product });
};

exports.updateProduct = async (req, res) => {
  const { name, category, price, stock } = req.body;
  const data = {};

  if (name !== undefined) data.name = String(name).trim();
  if (category !== undefined) data.category = String(category).trim();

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

  const product = await prisma.product.update({
    where: { id: req.params.id },
    data,
  });

  res.json({ success: true, data: product });
};

exports.deleteProduct = async (req, res) => {
  await prisma.product.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "Product deleted successfully" });
};

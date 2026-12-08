
const prisma = require("../config/prisma");

exports.getSuppliers = async (req, res) => {
  const suppliers = await prisma.supplier.findMany({
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, data: suppliers });
};

exports.getSupplier = async (req, res) => {
  const supplier = await prisma.supplier.findUnique({
    where: { id: req.params.id },
  });

  if (!supplier) {
    return res.status(404).json({ success: false, message: "Supplier not found" });
  }

  res.json({ success: true, data: supplier });
};

exports.createSupplier = async (req, res) => {
  const { supplierCode, name, contact, email, phone, address } = req.body;

  if (!supplierCode || !name || !contact || !email || !phone || !address) {
    return res.status(400).json({
      success: false,
      message: "All supplier fields are required",
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: "Invalid email address" });
  }

  const supplier = await prisma.supplier.create({
    data: {
      supplierCode: supplierCode.trim(),
      name: name.trim(),
      contact: contact.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      address: address.trim(),
    },
  });

  res.status(201).json({ success: true, data: supplier });
};

exports.updateSupplier = async (req, res) => {
  const allowed = ["name", "contact", "email", "phone", "address", "status"];
  const data = {};

  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      data[field] = String(req.body[field]).trim();
    }
  }

  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return res.status(400).json({ success: false, message: "Invalid email address" });
  }

  const supplier = await prisma.supplier.update({
    where: { id: req.params.id },
    data,
  });

  res.json({ success: true, data: supplier });
};

exports.deleteSupplier = async (req, res) => {
  await prisma.supplier.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "Supplier deleted successfully" });
};

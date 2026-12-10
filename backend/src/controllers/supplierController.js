
const prisma = require("../config/prisma");
const { isNonEmptyString, isValidEmail } = require("../utils/validators");
const { parsePagination } = require("../utils/pagination");
const { buildSupplierWhere } = require("../utils/supplierFilters");

function mapSupplierError(error, res) {
  if (error.code === "P2002") {
    return res.status(409).json({ success: false, message: "Supplier code or email already exists" });
  }
  if (error.code === "P2025") {
    return res.status(404).json({ success: false, message: "Supplier not found" });
  }
  if (error.code === "P2003" || error.code === "P2014") {
    return res.status(409).json({
      success: false,
      message: "This supplier is linked to purchase history. Mark it Inactive instead.",
    });
  }
  throw error;
}

exports.getSuppliers = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { where, error } = buildSupplierWhere(req.query);

  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  const [suppliers, total, allTotal, active, inactive] = await prisma.$transaction([
    prisma.supplier.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.supplier.count({ where }),
    prisma.supplier.count(),
    prisma.supplier.count({ where: { status: "Active" } }),
    prisma.supplier.count({ where: { status: "Inactive" } }),
  ]);

  res.json({
    success: true,
    data: suppliers,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    summary: { total: allTotal, active, inactive },
  });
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

  if ([supplierCode, name, contact, email, phone, address].some((value) => !isNonEmptyString(value))) {
    return res.status(400).json({
      success: false,
      message: "All supplier fields are required",
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ success: false, message: "Invalid email address" });
  }

  try {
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

    return res.status(201).json({ success: true, data: supplier });
  } catch (error) {
    return mapSupplierError(error, res);
  }
};

exports.updateSupplier = async (req, res) => {
  const allowed = ["name", "contact", "email", "phone", "address", "status"];
  const data = {};

  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      if (!isNonEmptyString(req.body[field])) {
        return res.status(400).json({ success: false, message: field + " must be a non-empty string" });
      }
      data[field] = req.body[field].trim();
    }
  }

  if (data.email) {
    if (!isValidEmail(data.email)) {
      return res.status(400).json({ success: false, message: "Invalid email address" });
    }
    data.email = data.email.toLowerCase();
  }

  if (Object.keys(data).length === 0) {
    return res.status(400).json({ success: false, message: "Provide fields to update" });
  }
  if (data.status && !["Active", "Inactive"].includes(data.status)) {
    return res.status(400).json({ success: false, message: "Invalid supplier status" });
  }

  try {
    const supplier = await prisma.supplier.update({ where: { id: req.params.id }, data });
    return res.json({ success: true, data: supplier });
  } catch (error) {
    return mapSupplierError(error, res);
  }
};

exports.deleteSupplier = async (req, res) => {
  try {
    await prisma.supplier.delete({ where: { id: req.params.id } });
    return res.json({ success: true, message: "Supplier deleted successfully" });
  } catch (error) {
    return mapSupplierError(error, res);
  }
};

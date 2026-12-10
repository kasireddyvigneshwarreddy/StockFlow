const prisma = require("../config/prisma");
const { LOW_STOCK_THRESHOLD } = require("../config/inventory");

exports.getSummary = async (req, res) => {
  const [
    productCount,
    supplierCount,
    purchaseCount,
    salesCount,
    lowStockCount,
    outOfStockCount,
    paidRevenue,
    pendingPayments,
    products,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.supplier.count(),
    prisma.purchase.count(),
    prisma.sale.count(),
    prisma.product.count({ where: { stock: { gt: 0, lt: LOW_STOCK_THRESHOLD } } }),
    prisma.product.count({ where: { stock: 0 } }),
    prisma.sale.aggregate({
      where: { paymentStatus: "Paid" },
      _sum: { totalAmount: true },
    }),
    prisma.sale.count({ where: { paymentStatus: "Pending" } }),
    prisma.product.findMany({ select: { stock: true, price: true } }),
  ]);

  const totalUnits = products.reduce((sum, product) => sum + product.stock, 0);
  const inventoryValue = products.reduce(
    (sum, product) => sum + product.stock * product.price,
    0
  );

  res.json({
    success: true,
    data: {
      productCount,
      supplierCount,
      purchaseCount,
      salesCount,
      lowStockCount,
      outOfStockCount,
      pendingPayments,
      paidRevenue: paidRevenue._sum.totalAmount || 0,
      totalUnits,
      inventoryValue,
    },
  });
};

async function receivePurchaseStock(tx, purchase) {
  const product = await tx.product.findUnique({
    where: { id: purchase.productId },
  });

  if (!product) {
    throw Object.assign(new Error("Product not found"), { status: 404 });
  }

  const update = await tx.product.updateMany({
    where: {
      id: product.id,
      stock: product.stock,
    },
    data: {
      stock: { increment: purchase.quantity },
    },
  });

  if (update.count !== 1) {
    throw Object.assign(
      new Error("Product stock changed while receiving this purchase. Refresh and try again."),
      { status: 409 }
    );
  }

  const updatedProduct = await tx.product.findUnique({
    where: { id: product.id },
  });

  await tx.stockMovement.create({
    data: {
      productId: product.id,
      type: "IN",
      quantity: purchase.quantity,
      previousStock: product.stock,
      newStock: updatedProduct.stock,
      reason: `Purchase ${purchase.purchaseCode}`,
    },
  });

  return updatedProduct;
}

module.exports = { receivePurchaseStock };

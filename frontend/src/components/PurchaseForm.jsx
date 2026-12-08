
import { useMemo, useState } from "react";
import { X, ShoppingCart } from "lucide-react";
import { products as initialProducts } from "../data/products";
import { suppliers as initialSuppliers } from "../data/suppliers";

function PurchaseForm({ onAdd, onClose }) {
  const [supplierId, setSupplierId] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitPrice, setUnitPrice] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [status, setStatus] = useState("Pending");
  const [error, setError] = useState("");

  const selectedProduct = initialProducts.find(
    (product) => String(product.id) === String(productId)
  );

  const selectedSupplier = initialSuppliers.find(
    (supplier) => String(supplier.id) === String(supplierId)
  );

  const totalAmount = useMemo(() => {
    return Number(quantity || 0) * Number(unitPrice || 0);
  }, [quantity, unitPrice]);

  const getProductName = (product) =>
    product?.name || product?.productName || "Unnamed Product";

  const getSupplierName = (supplier) =>
    supplier?.name ||
    supplier?.companyName ||
    supplier?.supplierName ||
    "Unnamed Supplier";

  const handleProductChange = (value) => {
    setProductId(value);

    const product = initialProducts.find(
      (item) => String(item.id) === String(value)
    );

    setUnitPrice(product ? String(product.price ?? "") : "");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!supplierId || !productId) {
      setError("Please select both a supplier and a product.");
      return;
    }

    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    if (!Number.isFinite(Number(unitPrice)) || Number(unitPrice) <= 0) {
      setError("Enter a valid purchase price.");
      return;
    }

    if (!purchaseDate) {
      setError("Please select a purchase date.");
      return;
    }

    if (!selectedSupplier || !selectedProduct) {
      setError("The selected supplier or product could not be found.");
      return;
    }

    const purchase = {
      id: `PUR-${Date.now()}`,
      supplierId: selectedSupplier.id,
      supplierName: getSupplierName(selectedSupplier),
      productId: selectedProduct.id,
      productName: getProductName(selectedProduct),
      quantity: Number(quantity),
      unitPrice: Number(unitPrice),
      totalAmount,
      status,
      purchaseDate,
    };

    onAdd(purchase);
  };

  return (
    <div className="purchase-modal-overlay">
      <div className="purchase-modal">
        <div className="purchase-modal-header">
          <div>
            <span className="purchase-modal-icon">
              <ShoppingCart size={20} />
            </span>
            <h2>Create Purchase Order</h2>
            <p>Enter supplier and product details below.</p>
          </div>

          <button
            type="button"
            className="purchase-close-button"
            onClick={onClose}
            aria-label="Close purchase form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="purchase-form">
          <div className="purchase-form-group">
            <label htmlFor="purchase-supplier">Supplier</label>
            <select
              id="purchase-supplier"
              value={supplierId}
              onChange={(event) => setSupplierId(event.target.value)}
              required
            >
              <option value="">Select supplier</option>
              {initialSuppliers
                .filter((supplier) => supplier.status !== "Inactive")
                .map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {getSupplierName(supplier)}
                  </option>
                ))}
            </select>
          </div>

          <div className="purchase-form-group">
            <label htmlFor="purchase-product">Product</label>
            <select
              id="purchase-product"
              value={productId}
              onChange={(event) => handleProductChange(event.target.value)}
              required
            >
              <option value="">Select product</option>
              {initialProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {getProductName(product)}
                </option>
              ))}
            </select>
          </div>

          {selectedProduct && (
            <div className="purchase-product-info">
              <span>
                Product ID: <strong>{selectedProduct.id}</strong>
              </span>
              <span>
                Current stock: <strong>{selectedProduct.stock ?? "N/A"}</strong>
              </span>
            </div>
          )}

          <div className="purchase-form-row">
            <div className="purchase-form-group">
              <label htmlFor="purchase-quantity">Quantity</label>
              <input
                id="purchase-quantity"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                required
              />
            </div>

            <div className="purchase-form-group">
              <label htmlFor="purchase-price">Unit Purchase Price (₹)</label>
              <input
                id="purchase-price"
                type="number"
                min="0.01"
                step="0.01"
                value={unitPrice}
                onChange={(event) => setUnitPrice(event.target.value)}
                placeholder="Enter price"
                required
              />
            </div>
          </div>

          <div className="purchase-form-row">
            <div className="purchase-form-group">
              <label htmlFor="purchase-date">Purchase Date</label>
              <input
                id="purchase-date"
                type="date"
                value={purchaseDate}
                onChange={(event) => setPurchaseDate(event.target.value)}
                required
              />
            </div>

            <div className="purchase-form-group">
              <label htmlFor="purchase-status">Order Status</label>
              <select
                id="purchase-status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="Pending">Pending</option>
                <option value="Ordered">Ordered</option>
                <option value="Received">Received</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="purchase-total-box">
            <span>Total Purchase Amount</span>
            <strong>
              ₹
              {totalAmount.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </strong>
          </div>

          {error && <p className="purchase-form-error">{error}</p>}

          <div className="purchase-form-actions">
            <button
              type="button"
              className="purchase-cancel-button"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="purchase-submit-button">
              Create Purchase
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PurchaseForm;

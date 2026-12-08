
import { useMemo, useState } from "react";
import { X, ShoppingBag } from "lucide-react";
import { products } from "../data/products";

function SalesForm({ onAdd, onClose }) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unitPrice, setUnitPrice] = useState("");
  const [saleDate, setSaleDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [paymentStatus, setPaymentStatus] = useState("Paid");
  const [error, setError] = useState("");

  const selectedProduct = products.find(
    (product) => product.id === productId
  );

  const totalAmount = useMemo(
    () => Number(quantity || 0) * Number(unitPrice || 0),
    [quantity, unitPrice]
  );

  const handleProductChange = (value) => {
    setProductId(value);

    const product = products.find((item) => item.id === value);
    setUnitPrice(product ? String(product.price) : "");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!customerName.trim()) {
      setError("Please enter the customer name.");
      return;
    }

    if (!/^\d{10}$/.test(customerPhone)) {
      setError("Enter a valid 10-digit customer phone number.");
      return;
    }

    if (!selectedProduct) {
      setError("Please select a product.");
      return;
    }

    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    if (!Number.isFinite(Number(unitPrice)) || Number(unitPrice) <= 0) {
      setError("Enter a valid selling price.");
      return;
    }

    if (!saleDate) {
      setError("Please select the sale date.");
      return;
    }

    const sale = {
      id: `SAL-${Date.now()}`,
      customerName: customerName.trim(),
      customerPhone,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      quantity: Number(quantity),
      unitPrice: Number(unitPrice),
      totalAmount,
      paymentStatus,
      saleDate,
    };

    onAdd(sale);
  };

  return (
    <div className="sales-modal-overlay">
      <div className="sales-modal">
        <div className="sales-modal-header">
          <div>
            <span className="sales-modal-icon">
              <ShoppingBag size={20} />
            </span>
            <h2>Create Sales Order</h2>
            <p>Enter customer and sales details.</p>
          </div>

          <button
            type="button"
            className="sales-close-button"
            onClick={onClose}
            aria-label="Close sales form"
          >
            <X size={20} />
          </button>
        </div>

        <form className="sales-form" onSubmit={handleSubmit}>
          <div className="sales-form-group">
            <label htmlFor="sales-customer-name">Customer Name</label>
            <input
              id="sales-customer-name"
              type="text"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Enter customer name"
              maxLength={80}
              required
            />
          </div>

          <div className="sales-form-group">
            <label htmlFor="sales-customer-phone">Customer Phone</label>
            <input
              id="sales-customer-phone"
              type="tel"
              value={customerPhone}
              onChange={(event) =>
                setCustomerPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="10-digit phone number"
              maxLength={10}
              required
            />
          </div>

          <div className="sales-form-group">
            <label htmlFor="sales-product">Select Product</label>
            <select
              id="sales-product"
              value={productId}
              onChange={(event) => handleProductChange(event.target.value)}
              required
            >
              <option value="">Choose a product</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>

          {selectedProduct && (
            <div className="sales-product-info">
              <span>
                Product ID: <strong>{selectedProduct.id}</strong>
              </span>
              <span>
                Available stock: <strong>{selectedProduct.stock}</strong>
              </span>
            </div>
          )}

          <div className="sales-form-row">
            <div className="sales-form-group">
              <label htmlFor="sales-quantity">Quantity</label>
              <input
                id="sales-quantity"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                required
              />
            </div>

            <div className="sales-form-group">
              <label htmlFor="sales-price">Selling Price (₹)</label>
              <input
                id="sales-price"
                type="number"
                min="0.01"
                step="0.01"
                value={unitPrice}
                onChange={(event) => setUnitPrice(event.target.value)}
                placeholder="Enter selling price"
                required
              />
            </div>
          </div>

          <div className="sales-form-row">
            <div className="sales-form-group">
              <label htmlFor="sales-date">Sale Date</label>
              <input
                id="sales-date"
                type="date"
                value={saleDate}
                onChange={(event) => setSaleDate(event.target.value)}
                required
              />
            </div>

            <div className="sales-form-group">
              <label htmlFor="sales-payment-status">Payment Status</label>
              <select
                id="sales-payment-status"
                value={paymentStatus}
                onChange={(event) => setPaymentStatus(event.target.value)}
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>
          </div>

          <div className="sales-total-box">
            <span>Total Sales Amount</span>
            <strong>
              ₹
              {totalAmount.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </strong>
          </div>

          {error && <p className="sales-form-error">{error}</p>}

          <div className="sales-form-actions">
            <button
              type="button"
              className="sales-cancel-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="sales-submit-button">
              Create Sale
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SalesForm;

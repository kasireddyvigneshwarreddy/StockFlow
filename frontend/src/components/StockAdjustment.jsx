
import { useState } from "react";
import { X } from "lucide-react";

function StockAdjustment({ product, onSave, onClose }) {
  const [type, setType] = useState("IN");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("New purchase");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount <= 0) {
      setError("Enter a whole number greater than zero.");
      return;
    }

    if (type === "OUT" && amount > product.stock) {
      setError("Insufficient stock for this adjustment.");
      return;
    }

    onSave({
      product,
      type,
      quantity: amount,
      reason,
    });
  }

  return (
    <div className="product-modal-backdrop">
      <div className="product-modal">
        <div className="product-modal-header">
          <div>
            <h2>Adjust Stock</h2>
            <p>{product.name} · Current stock: {product.stock}</p>
          </div>

          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
            aria-label="Close stock adjustment"
          >
            <X size={20} />
          </button>
        </div>

        <form className="add-product-form" onSubmit={handleSubmit}>
          <label>
            Adjustment Type
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="IN">Stock In (Increase)</option>
              <option value="OUT">Stock Out (Decrease)</option>
            </select>
          </label>

          <label>
            Quantity
            <input
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter quantity"
              required
            />
          </label>

          <label>
            Reason
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            >
              <option>New purchase</option>
              <option>Supplier delivery</option>
              <option>Sales order</option>
              <option>Damaged goods</option>
              <option>Stock correction</option>
              <option>Returned goods</option>
            </select>
          </label>

          {error && <p className="product-form-error">{error}</p>}

          <div className="product-form-actions">
            <button
              type="button"
              className="cancel-product-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="save-product-button">
              Save Adjustment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StockAdjustment;

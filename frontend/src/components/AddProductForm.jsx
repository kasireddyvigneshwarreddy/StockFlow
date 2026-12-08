
import { useState } from "react";
import { X } from "lucide-react";

function AddProductForm({ onAdd, onUpdate, onClose, product }) {
  const isEditing = Boolean(product);

  const [formData, setFormData] = useState({
    productCode: product?.productCode || "",
    name: product?.name || "",
    category: product?.category || "Electronics",
    price: product?.price?.toString() || "",
    stock: product?.stock?.toString() || "",
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const price = Number(formData.price);
    const stock = Number(formData.stock);

    if (!formData.productCode.trim()) {
      setError("Product code is required.");
      return;
    }

    if (!formData.name.trim()) {
      setError("Product name is required.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a valid price greater than zero.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a whole number and cannot be negative.");
      return;
    }

    const productData = {
      productCode: formData.productCode.trim(),
      name: formData.name.trim(),
      category: formData.category,
      price,
      stock,
    };

    try {
      setSaving(true);

      if (isEditing) {
        await onUpdate({ ...product, ...productData });
      } else {
        await onAdd(productData);
      }
    } catch (err) {
      setError(err.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="product-modal-backdrop">
      <div className="product-modal">
        <div className="product-modal-header">
          <div>
            <h2>{isEditing ? "Edit Product" : "Add New Product"}</h2>
            <p>
              {isEditing
                ? "Update the product details."
                : "Enter the details of your new product."}
            </p>
          </div>

          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
            aria-label="Close form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="add-product-form">
          <label>
            Product Code
            <input
              name="productCode"
              value={formData.productCode}
              onChange={handleChange}
              placeholder="Example: PRD001"
              required
            />
          </label>

          <label>
            Product Name
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />
          </label>

          <label>
            Category
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option>Electronics</option>
              <option>Furniture</option>
              <option>Accessories</option>
              <option>Clothing</option>
              <option>Others</option>
            </select>
          </label>

          <label>
            Price (₹)
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="Enter price"
              min="0.01"
              step="0.01"
              required
            />
          </label>

          <label>
            Stock Quantity
            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              placeholder="Enter stock quantity"
              min="0"
              step="1"
              required
            />
          </label>

          {error && <p className="product-form-error">{error}</p>}

          <div className="product-form-actions">
            <button
              type="button"
              className="cancel-product-button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-product-button"
              disabled={saving}
            >
              {saving ? "Saving..." : isEditing ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProductForm;

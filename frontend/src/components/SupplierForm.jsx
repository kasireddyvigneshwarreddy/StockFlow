
import { useState } from "react";
import { X } from "lucide-react";

function SupplierForm({ onAdd, onClose }) {
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    email: "",
    phone: "",
    address: "",
    status: "Active",
  });

  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.contact.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.address.trim()
    ) {
      setError("Please complete all supplier details.");
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);

    if (!emailValid) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    onAdd({
      ...formData,
      supplierCode: `SUP-${Date.now()}`,
      name: formData.name.trim(),
      contact: formData.contact.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
    });
  }

  return (
    <div className="product-modal-backdrop">
      <div className="product-modal supplier-modal">
        <div className="product-modal-header">
          <div>
            <h2>Add New Supplier</h2>
            <p>Enter supplier contact information.</p>
          </div>

          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
            aria-label="Close supplier form"
          >
            <X size={20} />
          </button>
        </div>

        <form className="add-product-form" onSubmit={handleSubmit}>
          <label>
            Company Name
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter company name"
              required
            />
          </label>

          <label>
            Contact Person
            <input
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              placeholder="Enter contact person"
              required
            />
          </label>

          <label>
            Email Address
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="supplier@example.com"
              required
            />
          </label>

          <label>
            Phone Number
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="10-digit phone number"
              maxLength={10}
              required
            />
          </label>

          <label>
            Address
            <input
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter supplier address"
              required
            />
          </label>

          <label>
            Supplier Status
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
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
              Add Supplier
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SupplierForm;

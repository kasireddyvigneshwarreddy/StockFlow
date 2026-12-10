
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Building2,
  Mail,
  Phone,
  MapPin,
  Users,
} from "lucide-react";

import { api } from "../services/api";
import SupplierForm from "./SupplierForm";

function SupplierList() {
  const [supplierList, setSupplierList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  async function loadSuppliers() {
    setError("");
    try {
      const response = await api.getSuppliers();
      setSupplierList(Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      setError(err.message || "Unable to load suppliers.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSuppliers();
  }, []);

  const filteredSuppliers = supplierList.filter((supplier) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      supplier.name.toLowerCase().includes(searchValue) ||
      (supplier.supplierCode || supplier.id).toLowerCase().includes(searchValue) ||
      supplier.contact.toLowerCase().includes(searchValue) ||
      supplier.email.toLowerCase().includes(searchValue) ||
      supplier.phone.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "All" || supplier.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  async function handleAddSupplier(newSupplier) {
    try {
      setError("");
      await api.createSupplier(newSupplier);
      await loadSuppliers();
      setShowForm(false);
      setSearch("");
      setStatusFilter("All");
    } catch (err) {
      setError(err.message || "Unable to create supplier.");
    }
  }

  async function handleSupplierStatusChange(supplier, status) {
    try {
      setError("");
      await api.updateSupplier(supplier.id, { status });
      await loadSuppliers();
    } catch (err) {
      setError(err.message || "Unable to update supplier status.");
    }
  }

  const activeCount = supplierList.filter(
    (supplier) => supplier.status === "Active"
  ).length;

  return (
    <section className="supplier-section">
      <div className="supplier-heading">
        <div>
          <p className="welcome-label">MANAGEMENT</p>
          <h2>Supplier Management</h2>
          <p>Manage your suppliers and their contact information.</p>
        </div>

        <button
          className="add-product-trigger"
          onClick={() => setShowForm(true)}
        >
          <Plus size={17} />
          Add Supplier
        </button>
      </div>

      {error && <div className="product-form-error" role="alert">{error}</div>}

      <div className="supplier-stats">
        <div className="supplier-stat-card">
          <Users size={22} />
          <div>
            <span>Total Suppliers</span>
            <h3>{supplierList.length}</h3>
          </div>
        </div>

        <div className="supplier-stat-card">
          <Building2 size={22} />
          <div>
            <span>Active Suppliers</span>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="supplier-stat-card">
          <Building2 size={22} />
          <div>
            <span>Inactive Suppliers</span>
            <h3>{supplierList.length - activeCount}</h3>
          </div>
        </div>
      </div>

      <div className="supplier-toolbar">
        <div className="product-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search supplier, ID, contact, email or phone..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All Suppliers</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      <div className="panel supplier-table-panel">
        <div className="table-container">
          <table className="transactions-table supplier-table">
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Supplier ID</th>
                <th>Contact Person</th>
                <th>Contact Details</th>
                <th>Address</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="empty-products">Loading suppliers...</td></tr>
              ) : filteredSuppliers.map((supplier) => (
                <tr key={supplier.id}>
                  <td>
                    <div className="supplier-name-cell">
                      <span className="supplier-icon">
                        <Building2 size={19} />
                      </span>
                      <strong>{supplier.name}</strong>
                    </div>
                  </td>

                  <td>{supplier.supplierCode || supplier.id}</td>

                  <td>{supplier.contact}</td>

                  <td>
                    <div className="supplier-contact-details">
                      <span>
                        <Mail size={13} />
                        {supplier.email}
                      </span>
                      <span>
                        <Phone size={13} />
                        {supplier.phone}
                      </span>
                    </div>
                  </td>

                  <td>
                    <span className="supplier-address">
                      <MapPin size={14} />
                      {supplier.address}
                    </span>
                  </td>

                  <td>
                    <select
                      className={`transaction-status ${supplier.status === "Active" ? "completed" : "cancelled"}`}
                      aria-label={`Status for ${supplier.name}`}
                      value={supplier.status}
                      onChange={(event) => handleSupplierStatusChange(supplier, event.target.value)}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </td>
                </tr>
              ))}

              {!loading && filteredSuppliers.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-products">
                    No suppliers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <SupplierForm
          onAdd={handleAddSupplier}
          onClose={() => setShowForm(false)}
        />
      )}
    </section>
  );
}

export default SupplierList;

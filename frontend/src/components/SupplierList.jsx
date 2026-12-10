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
  const [summary, setSummary] = useState({ total: 0, active: 0, inactive: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  async function loadSuppliers(overrides = {}) {
    setError("");
    setLoading(true);
    const page = overrides.page ?? currentPage;
    const searchValue = overrides.search ?? search;
    const status = overrides.status ?? (statusFilter === "All" ? "" : statusFilter);

    try {
      const response = await api.getSuppliers({
        page,
        limit: 25,
        search: searchValue,
        status,
      });
      setSupplierList(Array.isArray(response?.data) ? response.data : []);
      setPagination(response.pagination || { page, limit: 25, total: 0, totalPages: 1 });
      setSummary(response.summary || { total: 0, active: 0, inactive: 0 });
    } catch (err) {
      setError(err.message || "Unable to load suppliers.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSuppliers();
  }, [currentPage, search, statusFilter]);

  const filteredSuppliers = supplierList;

  async function handleAddSupplier(newSupplier) {
    try {
      setError("");
      await api.createSupplier(newSupplier);
      setShowForm(false);
      setSearch("");
      setStatusFilter("All");
      setCurrentPage(1);
      await loadSuppliers({ page: 1, search: "", status: "" });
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
            <h3>{summary.total}</h3>
          </div>
        </div>

        <div className="supplier-stat-card">
          <Building2 size={22} />
          <div>
            <span>Active Suppliers</span>
            <h3>{summary.active}</h3>
          </div>
        </div>

        <div className="supplier-stat-card">
          <Building2 size={22} />
          <div>
            <span>Inactive Suppliers</span>
            <h3>{summary.inactive}</h3>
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
            onChange={(event) => {
              setCurrentPage(1);
              setSearch(event.target.value);
            }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => {
            setCurrentPage(1);
            setStatusFilter(event.target.value);
          }}
        >
          <option value="All">All Suppliers</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      <div className="product-pagination">
        <span>Page {pagination.page} of {Math.max(pagination.totalPages, 1)} · {pagination.total} matching suppliers</span>
        <div>
          <button type="button" className="reset-product-filters" disabled={currentPage <= 1 || loading} onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}>Previous</button>
          <button type="button" className="reset-product-filters" disabled={currentPage >= pagination.totalPages || loading} onClick={() => setCurrentPage((page) => page + 1)}>Next</button>
        </div>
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
                      <span><Mail size={13} />{supplier.email}</span>
                      <span><Phone size={13} />{supplier.phone}</span>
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
                  <td colSpan="6" className="empty-products">No suppliers found.</td>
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

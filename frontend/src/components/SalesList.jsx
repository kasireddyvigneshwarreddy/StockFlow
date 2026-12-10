
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  ShoppingBag,
  IndianRupee,
  Clock,
  CheckCircle,
} from "lucide-react";
import { api } from "../services/api";
import { downloadCsv } from "../utils/csv";
import SalesForm from "./SalesForm";

function SalesList() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [summary, setSummary] = useState({ total: 0, paidRevenue: 0, pendingPayments: 0, paidOrders: 0 });

  function getItems(response) {
    return Array.isArray(response?.data) ? response.data : [];
  }

  async function loadData(overrides = {}) {
    setError("");
    setLoading(true);
    const page = overrides.page ?? currentPage;
    const searchValue = overrides.search ?? search;
    const paymentStatus = overrides.paymentStatus ?? (statusFilter === "All" ? "" : statusFilter);

    try {
      const [salesResponse, productResponse] = await Promise.all([
        api.getSales({ page, limit: 25, search: searchValue, paymentStatus }),
        api.getProducts(),
      ]);
      setProducts(getItems(productResponse));
      setSales(getItems(salesResponse).map((sale) => ({
        ...sale,
        databaseId: sale.id,
        id: sale.saleCode || sale.id,
        productName: sale.product?.name || "Product",
        saleDate: sale.saleDate
          ? new Date(sale.saleDate).toISOString().slice(0, 10)
          : "",
      })));
      setPagination(salesResponse.pagination || { page, limit: 25, total: 0, totalPages: 1 });
      setSummary(salesResponse.summary || { total: 0, paidRevenue: 0, pendingPayments: 0, paidOrders: 0 });
    } catch (err) {
      setError(err.message || "Unable to load sales records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [currentPage, search, statusFilter]);

  const filteredSales = sales;
  const totalRevenue = summary.paidRevenue;
  const pendingCount = summary.pendingPayments;
  const paidCount = summary.paidOrders;

  const handleAddSale = async (newSale) => {
    try {
      setError("");
      await api.createSale({
        customerName: newSale.customerName,
        customerPhone: newSale.customerPhone,
        productId: newSale.productId,
        quantity: Number(newSale.quantity),
        unitPrice: Number(newSale.unitPrice),
        paymentStatus: newSale.paymentStatus,
      });
      setShowForm(false);
      setSearch("");
      setStatusFilter("All");
      setCurrentPage(1);
      await loadData({ page: 1, search: "", paymentStatus: "" });
    } catch (err) {
      setError(err.message || "Unable to create sale.");
    }
  };

  async function handlePaymentStatusChange(sale, paymentStatus) {
    try {
      setError("");
      await api.updatePaymentStatus(sale.databaseId, paymentStatus);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to update payment status.");
    }
  }

  const formatCurrency = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const getStatusClass = (status) => {
    switch (status) {
      case "Paid":
        return "sales-status-paid";
      case "Refunded":
        return "sales-status-refunded";
      default:
        return "sales-status-pending";
    }
  };

  return (
    <section className="sales-section">
      <div className="sales-heading">
        <div>
          <p className="sales-eyebrow">REVENUE MANAGEMENT</p>
          <h2>Sales Management</h2>
          <p>Manage customer orders and track sales transactions.</p>
        </div>

        <button
          type="button"
          className="sales-add-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          Create Sale
        </button>
        <button type="button" className="reset-product-filters" onClick={() => downloadCsv("stockflow-sales.csv", ["id", "customerName", "customerPhone", "productName", "quantity", "unitPrice", "totalAmount", "saleDate", "paymentStatus"], filteredSales)} disabled={filteredSales.length === 0}>
          Export CSV
        </button>
      </div>

      {error && <div className="product-form-error" role="alert">{error}</div>}

      <div className="sales-stats">
        <div className="sales-stat-card">
          <span className="sales-stat-icon sales-icon-blue">
            <ShoppingBag size={20} />
          </span>
          <div>
            <p>Total Orders</p>
            <h3>{summary.total}</h3>
          </div>
        </div>

        <div className="sales-stat-card">
          <span className="sales-stat-icon sales-icon-green">
            <IndianRupee size={20} />
          </span>
          <div>
            <p>Paid Revenue</p>
            <h3>{formatCurrency(totalRevenue)}</h3>
          </div>
        </div>

        <div className="sales-stat-card">
          <span className="sales-stat-icon sales-icon-orange">
            <Clock size={20} />
          </span>
          <div>
            <p>Pending Payments</p>
            <h3>{pendingCount}</h3>
          </div>
        </div>

        <div className="sales-stat-card">
          <span className="sales-stat-icon sales-icon-purple">
            <CheckCircle size={20} />
          </span>
          <div>
            <p>Paid Orders</p>
            <h3>{paidCount}</h3>
          </div>
        </div>
      </div>

      <div className="sales-table-panel">
        <div className="sales-toolbar">
          <div>
            <h3>Sales Transactions</h3>
            <p>Search and review customer sales records.</p>
          </div>

          <div className="sales-filters">
            <div className="sales-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search sale, customer or product..."
                value={search}
                onChange={(event) => { setCurrentPage(1); setSearch(event.target.value); }}
              />
            </div>

            <select
              aria-label="Filter sales by payment status"
              value={statusFilter}
              onChange={(event) => { setCurrentPage(1); setStatusFilter(event.target.value); }}
            >
              <option value="All">All Payments</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Refunded">Refunded</option>
            </select>
          </div>
        </div>

        <div className="product-pagination">
          <span>Page {pagination.page} of {Math.max(pagination.totalPages, 1)} · {pagination.total} matching sales</span>
          <div>
            <button type="button" className="reset-product-filters" disabled={currentPage <= 1 || loading} onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}>Previous</button>
            <button type="button" className="reset-product-filters" disabled={currentPage >= pagination.totalPages || loading} onClick={() => setCurrentPage((page) => page + 1)}>Next</button>
          </div>
        </div>

        <div className="sales-table-wrapper">
          <table className="sales-table">
            <thead>
              <tr>
                <th>Sale ID</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total Amount</th>
                <th>Sale Date</th>
                <th>Payment Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr><td colSpan="9" className="sales-empty-state">Loading sales...</td></tr>
              ) : filteredSales.length > 0 ? (
                filteredSales.map((sale) => (
                  <tr key={sale.id}>
                    <td className="sales-id-cell">{sale.id}</td>
                    <td>{sale.customerName}</td>
                    <td>{sale.customerPhone}</td>
                    <td>{sale.productName}</td>
                    <td>{sale.quantity}</td>
                    <td>{formatCurrency(sale.unitPrice)}</td>
                    <td className="sales-amount-cell">
                      {formatCurrency(sale.totalAmount)}
                    </td>
                    <td>{sale.saleDate}</td>
                    <td>
                      <select
                        className={`sales-status ${getStatusClass(sale.paymentStatus)}`}
                        aria-label={`Payment status for ${sale.id}`}
                        value={sale.paymentStatus}
                        onChange={(event) => handlePaymentStatusChange(sale, event.target.value)}
                      >
                        <option value="Paid">Paid</option>
                        <option value="Pending">Pending</option>
                        <option value="Refunded">Refunded</option>
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="sales-empty-state">
                    <ShoppingBag size={24} />
                    <p>No sales records found.</p>
                    <span>Try changing your search or payment filter.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="sales-table-footer">
          Showing {filteredSales.length} of {pagination.total} matching sales records
        </div>
      </div>

      {showForm && (
        <SalesForm
          products={products}
          onAdd={handleAddSale}
          onClose={() => setShowForm(false)}
        />
      )}
    </section>
  );
}

export default SalesList;

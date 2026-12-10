
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  ShoppingBag,
  IndianRupee,
  Clock,
  CheckCircle,
} from "lucide-react";
import { api } from "../services/api";
import SalesForm from "./SalesForm";

function exportSalesToCsv(sales) {
  const columns = ["id", "customerName", "customerPhone", "productName", "quantity", "unitPrice", "totalAmount", "saleDate", "paymentStatus"];
  const escapeCsv = (value) => {
    const text = String(value ?? "");
    const safeText = typeof value === "string" && /^[\s\u0000-\u001f]*[=+\-@]/.test(text)
      ? "'" + text
      : text;
    return '"' + safeText.replace(/"/g, '""') + '"';
  };
  const rows = [
    columns.join(","),
    ...sales.map((sale) => columns.map((column) => escapeCsv(sale[column])).join(",")),
  ];
  const blob = new Blob([rows.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "stockflow-sales.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function SalesList() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  function getItems(response) {
    return Array.isArray(response?.data) ? response.data : [];
  }

  async function loadData() {
    setError("");
    try {
      const [salesResponse, productResponse] = await Promise.all([
        api.getSales(),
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
    } catch (err) {
      setError(err.message || "Unable to load sales records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        sale.id.toLowerCase().includes(searchText) ||
        sale.customerName.toLowerCase().includes(searchText) ||
        sale.productName.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || sale.paymentStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [sales, search, statusFilter]);

  const totalRevenue = sales
    .filter((sale) => sale.paymentStatus === "Paid")
    .reduce((sum, sale) => sum + sale.totalAmount, 0);

  const pendingCount = sales.filter(
    (sale) => sale.paymentStatus === "Pending"
  ).length;

  const paidCount = sales.filter(
    (sale) => sale.paymentStatus === "Paid"
  ).length;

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
      await loadData();
      setShowForm(false);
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
        <button type="button" className="reset-product-filters" onClick={() => exportSalesToCsv(filteredSales)} disabled={filteredSales.length === 0}>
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
            <h3>{sales.length}</h3>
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
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              aria-label="Filter sales by payment status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Payments</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Refunded">Refunded</option>
            </select>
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
          Showing {filteredSales.length} of {sales.length} sales records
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


import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  ShoppingCart,
  IndianRupee,
  Clock,
  CheckCircle,
  Eye,
} from "lucide-react";
import { api } from "../services/api";
import PurchaseForm from "./PurchaseForm";

function exportPurchasesToCsv(purchases) {
  const columns = ["id", "supplierName", "productName", "quantity", "unitPrice", "totalAmount", "purchaseDate", "status"];
  const escapeCsv = (value) => {
    const text = String(value ?? "");
    const safeText = typeof value === "string" && /^[\s\u0000-\u001f]*[=+\-@]/.test(text)
      ? "'" + text
      : text;
    return '"' + safeText.replace(/"/g, '""') + '"';
  };
  const rows = [
    columns.join(","),
    ...purchases.map((purchase) => columns.map((column) => escapeCsv(purchase[column])).join(",")),
  ];
  const blob = new Blob([rows.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "stockflow-purchases.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function PurchaseList() {
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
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
      const [purchaseResponse, productResponse, supplierResponse] = await Promise.all([
        api.getPurchases(),
        api.getProducts(),
        api.getSuppliers(),
      ]);
      setProducts(getItems(productResponse));
      setSuppliers(getItems(supplierResponse));
      setPurchases(getItems(purchaseResponse).map((purchase) => ({
        ...purchase,
        databaseId: purchase.id,
        id: purchase.purchaseCode || purchase.id,
        supplierName: purchase.supplier?.name || "Supplier",
        productName: purchase.product?.name || "Product",
        purchaseDate: purchase.purchaseDate
          ? new Date(purchase.purchaseDate).toISOString().slice(0, 10)
          : "",
      })));
    } catch (err) {
      setError(err.message || "Unable to load purchase records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredPurchases = useMemo(() => {
    return purchases.filter((purchase) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        purchase.id.toLowerCase().includes(searchText) ||
        purchase.supplierName.toLowerCase().includes(searchText) ||
        purchase.productName.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || purchase.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [purchases, search, statusFilter]);

  const totalValue = purchases.reduce(
    (sum, purchase) => sum + purchase.totalAmount,
    0
  );

  const pendingCount = purchases.filter(
    (purchase) =>
      purchase.status === "Pending" || purchase.status === "Ordered"
  ).length;

  const receivedCount = purchases.filter(
    (purchase) => purchase.status === "Received"
  ).length;

  const handleAddPurchase = async (newPurchase) => {
    try {
      setError("");
      await api.createPurchase({
        supplierId: newPurchase.supplierId,
        productId: newPurchase.productId,
        quantity: Number(newPurchase.quantity),
        unitPrice: Number(newPurchase.unitPrice),
        status: newPurchase.status,
      });
      await loadData();
      setShowForm(false);
    } catch (err) {
      setError(err.message || "Unable to create purchase.");
    }
  };

  async function handlePurchaseStatusChange(purchase, status) {
    try {
      setError("");
      await api.updatePurchaseStatus(purchase.databaseId, status);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to update purchase status.");
    }
  }

  function getAllowedStatuses(status) {
    if (status === "Pending") return ["Pending", "Ordered", "Cancelled"];
    if (status === "Ordered") return ["Ordered", "Received", "Cancelled"];
    return [status];
  }

  const getStatusClass = (status) => {
    switch (status) {
      case "Received":
        return "purchase-status-received";
      case "Ordered":
        return "purchase-status-ordered";
      case "Cancelled":
        return "purchase-status-cancelled";
      default:
        return "purchase-status-pending";
    }
  };

  const formatCurrency = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <section className="purchase-section">
      <div className="purchase-heading">
        <div>
          <p className="purchase-eyebrow">PROCUREMENT</p>
          <h2>Purchase Management</h2>
          <p>Manage supplier orders and track purchase records.</p>
        </div>

        <button
          type="button"
          className="purchase-add-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          Create Purchase
        </button>
        <button type="button" className="reset-product-filters" onClick={() => exportPurchasesToCsv(filteredPurchases)} disabled={filteredPurchases.length === 0}>
          Export CSV
        </button>
      </div>

      {error && <div className="product-form-error" role="alert">{error}</div>}

      <div className="purchase-stats">
        <div className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-icon-blue">
            <ShoppingCart size={20} />
          </span>
          <div>
            <p>Total Orders</p>
            <h3>{purchases.length}</h3>
          </div>
        </div>

        <div className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-icon-purple">
            <IndianRupee size={20} />
          </span>
          <div>
            <p>Total Purchase Value</p>
            <h3>{formatCurrency(totalValue)}</h3>
          </div>
        </div>

        <div className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-icon-orange">
            <Clock size={20} />
          </span>
          <div>
            <p>Pending Orders</p>
            <h3>{pendingCount}</h3>
          </div>
        </div>

        <div className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-icon-green">
            <CheckCircle size={20} />
          </span>
          <div>
            <p>Received Orders</p>
            <h3>{receivedCount}</h3>
          </div>
        </div>
      </div>

      <div className="purchase-table-panel">
        <div className="purchase-toolbar">
          <div>
            <h3>Purchase Orders</h3>
            <p>View and search all purchase transactions.</p>
          </div>

          <div className="purchase-filters">
            <div className="purchase-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search purchase, supplier or product..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              aria-label="Filter purchases by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Ordered">Ordered</option>
              <option value="Received">Received</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="purchase-table-wrapper">
          <table className="purchase-table">
            <thead>
              <tr>
                <th>Purchase ID</th>
                <th>Supplier</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total Amount</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr><td colSpan="8" className="purchase-empty-state">Loading purchases...</td></tr>
              ) : filteredPurchases.length > 0 ? (
                filteredPurchases.map((purchase) => (
                  <tr key={purchase.id}>
                    <td className="purchase-id-cell">{purchase.id}</td>
                    <td>{purchase.supplierName}</td>
                    <td>{purchase.productName}</td>
                    <td>{purchase.quantity}</td>
                    <td>{formatCurrency(purchase.unitPrice)}</td>
                    <td className="purchase-amount-cell">
                      {formatCurrency(purchase.totalAmount)}
                    </td>
                    <td>{purchase.purchaseDate}</td>
                    <td>
                      <select
                        className={`purchase-status ${getStatusClass(purchase.status)}`}
                        aria-label={`Status for purchase ${purchase.id}`}
                        value={purchase.status}
                        onChange={(event) => handlePurchaseStatusChange(purchase, event.target.value)}
                      >
                        {getAllowedStatuses(purchase.status).map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="purchase-empty-state">
                    <Eye size={24} />
                    <p>No purchase orders found.</p>
                    <span>Try changing your search or status filter.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="purchase-table-footer">
          Showing {filteredPurchases.length} of {purchases.length} purchase
          orders
        </div>
      </div>

      {showForm && (
        <PurchaseForm
          products={products}
          suppliers={suppliers}
          onAdd={handleAddPurchase}
          onClose={() => setShowForm(false)}
        />
      )}
    </section>
  );
}

export default PurchaseList;

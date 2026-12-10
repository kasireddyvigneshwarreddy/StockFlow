
import { useEffect, useState } from "react";
import StatCard from "../components/StatCard";
import SalesChart from "../components/SalesChart";
import InventoryChart from "../components/InventoryChart";
import TransactionsTable from "../components/TransactionsTable";
import LowStockAlerts from "../components/LowStockAlerts";
import ProductList from "../components/ProductList";
import SupplierList from "../components/SupplierList";
import PurchaseList from "../components/PurchaseList";
import SalesList from "../components/SalesList";
import { dashboardStats } from "../data/dashboardStats";
import { api } from "../services/api";

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState("");

  useEffect(() => {
    let active = true;
    api.getDashboardSummary()
      .then((response) => { if (active) setSummary(response.data); })
      .catch((error) => { if (active) setSummaryError(error.message || "Unable to load dashboard summary."); });
    return () => { active = false; };
  }, []);

  const liveStats = summary ? dashboardStats.map((stat) => {
    const values = {
      "Total Products": Number(summary.productCount || 0).toLocaleString("en-IN"),
      "Stock Value": "₹" + Number(summary.inventoryValue || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 }),
      "Total Sales": "₹" + Number(summary.paidRevenue || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 }),
      "Low Stock Items": Number(summary.lowStockCount || 0).toLocaleString("en-IN"),
      "Out of Stock Items": Number(summary.outOfStockCount || 0).toLocaleString("en-IN"),
    };
    return { ...stat, value: values[stat.title] ?? stat.value, change: "" };
  }) : dashboardStats.map((stat) => ({ ...stat, value: "—", change: "Loading" }));

  return (
    <section className="dashboard">
      <div className="welcome-section">
        <div>
          <p className="welcome-label">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="welcome-description">
            Welcome back! Here's what's happening with your inventory today.
          </p>
        </div>
      </div>

      {summaryError && <p className="product-form-error" role="alert">{summaryError}</p>}

      <div className="stats-grid">
        {liveStats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="charts-grid">
        <SalesChart />
        <InventoryChart />
      </div>

      <TransactionsTable />
      <LowStockAlerts />
      <ProductList />
      <SupplierList />
      <PurchaseList />
      <SalesList />
    </section>
  );
}

export default Dashboard;

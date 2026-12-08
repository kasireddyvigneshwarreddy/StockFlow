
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

function Dashboard() {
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

      <div className="stats-grid">
        {dashboardStats.map((stat) => (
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

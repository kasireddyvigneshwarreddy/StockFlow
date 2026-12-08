
import StatCard from "../components/StatCard";
import SalesChart from "../components/SalesChart";
import InventoryChart from "../components/InventoryChart";
import TransactionsTable from "../components/TransactionsTable";
import LowStockAlerts from "../components/LowStockAlerts";
import ProductList from "../components/ProductList";
import SupplierList from "../components/SupplierList";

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
          <StatCard
            key={stat.id}
            title={stat.title}
            value={stat.value}
            change={stat.change}
            icon={stat.icon}
            color={stat.color}
          />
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
    </section>
  );
}

export default Dashboard;

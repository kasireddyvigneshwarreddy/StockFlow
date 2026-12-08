
import {
  Package,
  Warehouse,
  ShoppingCart,
  AlertTriangle,
  Plus,
} from "lucide-react";

import StatCard from "../components/StatCard";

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

        <button className="primary-button">
          <Plus size={18} />
          Add Product
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Products"
          value="2,450"
          change="+12.5%"
          icon={Package}
          color="blue"
        />

        <StatCard
          title="Stock Value"
          value="₹8,45,000"
          change="+8.2%"
          icon={Warehouse}
          color="purple"
        />

        <StatCard
          title="Total Sales"
          value="₹2,45,800"
          change="+18.4%"
          icon={ShoppingCart}
          color="green"
        />

        <StatCard
          title="Low Stock Items"
          value="18"
          change="Needs attention"
          icon={AlertTriangle}
          color="orange"
        />
      </div>

      <div className="panel dashboard-placeholder">
        <h3>Welcome to StockFlow</h3>
        <p>
          Your inventory dashboard is ready. Sales analytics,
          inventory distribution and transaction modules
          will be added in upcoming features.
        </p>
      </div>
    </section>
  );
}

export default Dashboard;


import StatCard from "../components/StatCard";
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

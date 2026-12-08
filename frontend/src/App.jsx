
import {
  LayoutDashboard,
  Package,
  Warehouse,
  Truck,
  ShoppingCart,
  ChartNoAxesCombined,
  Users,
  Settings,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  AlertTriangle,
  Menu,
  CalendarDays,
  Download,
  CircleDollarSign,
  Boxes,
  ClipboardList,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import "./App.css";

const salesData = [
  { month: "Jan", sales: 12000, purchases: 8000 },
  { month: "Feb", sales: 18000, purchases: 11000 },
  { month: "Mar", sales: 15000, purchases: 9000 },
  { month: "Apr", sales: 24000, purchases: 14000 },
  { month: "May", sales: 21000, purchases: 12000 },
  { month: "Jun", sales: 30000, purchases: 18000 },
  { month: "Jul", sales: 26000, purchases: 16000 },
];

const inventoryData = [
  { name: "Electronics", value: 40, color: "#2563eb" },
  { name: "Clothing", value: 25, color: "#60a5fa" },
  { name: "Furniture", value: 20, color: "#93c5fd" },
  { name: "Others", value: 15, color: "#dbeafe" },
];

const transactions = [
  {
    id: "#TRX-1001",
    product: "Wireless Headphones",
    category: "Electronics",
    date: "08 Dec 2026",
    amount: "₹12,500",
    status: "Completed",
  },
  {
    id: "#TRX-1002",
    product: "Office Chair",
    category: "Furniture",
    date: "07 Dec 2026",
    amount: "₹8,400",
    status: "Pending",
  },
  {
    id: "#TRX-1003",
    product: "Smart Watch",
    category: "Electronics",
    date: "07 Dec 2026",
    amount: "₹15,000",
    status: "Completed",
  },
  {
    id: "#TRX-1004",
    product: "Cotton T-Shirt",
    category: "Clothing",
    date: "06 Dec 2026",
    amount: "₹3,200",
    status: "Completed",
  },
];

const lowStockItems = [
  { name: "Wireless Mouse", category: "Electronics", stock: 5 },
  { name: "Office Desk", category: "Furniture", stock: 3 },
  { name: "USB Keyboard", category: "Electronics", stock: 7 },
];

function App() {
  const menuItems = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Products", icon: Package },
    { label: "Inventory", icon: Warehouse },
    { label: "Suppliers", icon: Truck },
    { label: "Purchases", icon: ShoppingCart },
    { label: "Sales", icon: CircleDollarSign },
    { label: "Reports", icon: ChartNoAxesCombined },
    { label: "Customers", icon: Users },
  ];

  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <Boxes size={25} />
          </div>
          <div>
            <h2>StockFlow</h2>
            <span>INVENTORY SYSTEM</span>
          </div>
        </div>

        <div className="workspace">
          <span className="workspace-dot"></span>
          Main Workspace
          <MoreHorizontal size={18} />
        </div>

        <p className="menu-heading">MENU</p>

        <nav className="navigation">
          {menuItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <button
                className={`nav-item ${index === 0 ? "active" : ""}`}
                key={item.label}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <p className="menu-heading">PREFERENCES</p>

          <button className="nav-item">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="help-card">
            <div className="help-icon">
              <ClipboardList size={20} />
            </div>
            <h4>Need help?</h4>
            <p>Contact our support team for assistance.</p>
            <button>Get Support</button>
          </div>

          <div className="profile">
            <div className="avatar">AD</div>
            <div className="profile-info">
              <strong>Admin User</strong>
              <span>Administrator</span>
            </div>
            <MoreHorizontal size={20} />
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">
          <button className="mobile-menu">
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            <span>Pages</span>
            <span>/</span>
            <strong>Dashboard</strong>
          </div>

          <div className="topbar-right">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search anything..."
              />
              <span>⌘ K</span>
            </div>

            <button className="notification-button">
              <Bell size={20} />
              <span></span>
            </button>

            <div className="top-avatar">AD</div>
          </div>
        </header>

        {/* DASHBOARD */}
        <section className="dashboard">

          <div className="welcome-section">
            <div>
              <p className="welcome-label">OVERVIEW</p>
              <h1>Dashboard</h1>
              <p className="welcome-description">
                Welcome back! Here's what's happening with your inventory today.
              </p>
            </div>

            <div className="welcome-actions">
              <button className="secondary-button">
                <CalendarDays size={17} />
                Last 7 Days
              </button>

              <button className="primary-button">
                <Plus size={18} />
                Add Product
              </button>
            </div>
          </div>

          {/* STATISTICS */}
          <div className="stats-grid">

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon blue">
                  <Package size={21} />
                </div>
                <span className="trend positive">
                  <ArrowUpRight size={15} /> 12.5%
                </span>
              </div>
              <p>Total Products</p>
              <h2>2,450</h2>
              <span className="stat-note">Compared to last month</span>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon purple">
                  <Warehouse size={21} />
                </div>
                <span className="trend positive">
                  <ArrowUpRight size={15} /> 8.2%
                </span>
              </div>
              <p>Stock Value</p>
              <h2>₹8,45,000</h2>
              <span className="stat-note">Current inventory value</span>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon green">
                  <ShoppingCart size={21} />
                </div>
                <span className="trend positive">
                  <ArrowUpRight size={15} /> 18.4%
                </span>
              </div>
              <p>Total Sales</p>
              <h2>₹2,45,800</h2>
              <span className="stat-note">Compared to last month</span>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon orange">
                  <AlertTriangle size={21} />
                </div>
                <span className="trend negative">
                  <ArrowDownRight size={15} /> 4.2%
                </span>
              </div>
              <p>Low Stock Items</p>
              <h2>18</h2>
              <span className="stat-note">Products need restocking</span>
            </div>

          </div>

          {/* CHARTS */}
          <div className="charts-grid">

            <div className="panel sales-panel">
              <div className="panel-header">
                <div>
                  <h3>Sales Overview</h3>
                  <p>Track your sales and purchases over time</p>
                </div>
                <button className="icon-button">
                  <MoreHorizontal size={21} />
                </button>
              </div>

              <div className="chart-legend">
                <span><i className="legend-dot sales-dot"></i> Sales</span>
                <span><i className="legend-dot purchase-dot"></i> Purchases</span>
              </div>

              <div className="sales-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesData}>
                    <defs>
                      <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) => `${value / 1000}k`}
                    />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      stroke="#2563eb"
                      strokeWidth={3}
                      fill="url(#salesGradient)"
                    />
                    <Area
                      type="monotone"
                      dataKey="purchases"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      fill="none"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel inventory-panel">
              <div className="panel-header">
                <div>
                  <h3>Inventory Distribution</h3>
                  <p>Products by category</p>
                </div>
                <button className="icon-button">
                  <MoreHorizontal size={21} />
                </button>
              </div>

              <div className="inventory-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={inventoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {inventoryData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="chart-center">
                  <strong>2,450</strong>
                  <span>Products</span>
                </div>
              </div>

              <div className="category-legend">
                {inventoryData.map((item) => (
                  <div className="category-row" key={item.name}>
                    <span>
                      <i style={{ background: item.color }}></i>
                      {item.name}
                    </span>
                    <strong>{item.value}%</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* TABLE AND ALERTS */}
          <div className="bottom-grid">

            <div className="panel transactions-panel">
              <div className="panel-header">
                <div>
                  <h3>Recent Transactions</h3>
                  <p>Latest purchases and sales activity</p>
                </div>
                <button className="view-all">View All</button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>TRANSACTION ID</th>
                      <th>PRODUCT</th>
                      <th>DATE</th>
                      <th>AMOUNT</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {transactions.map((transaction) => (
                      <tr key={transaction.id}>
                        <td className="transaction-id">{transaction.id}</td>
                        <td>
                          <strong>{transaction.product}</strong>
                          <span className="product-category">
                            {transaction.category}
                          </span>
                        </td>
                        <td>{transaction.date}</td>
                        <td className="amount">{transaction.amount}</td>
                        <td>
                          <span className={`status ${transaction.status.toLowerCase()}`}>
                            {transaction.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="panel low-stock-panel">
              <div className="panel-header">
                <div>
                  <h3>Low Stock Alerts</h3>
                  <p>Items that need attention</p>
                </div>
                <span className="alert-count">3 Items</span>
              </div>

              <div className="low-stock-list">
                {lowStockItems.map((item) => (
                  <div className="stock-item" key={item.name}>
                    <div className="stock-product-icon">
                      <Package size={19} />
                    </div>
                    <div className="stock-product-info">
                      <strong>{item.name}</strong>
                      <span>{item.category}</span>
                    </div>
                    <div className="stock-quantity">
                      <strong>{item.stock}</strong>
                      <span>Left</span>
                    </div>
                  </div>
                ))}
              </div>

              <button className="restock-button">
                View All Alerts <ArrowUpRight size={16} />
              </button>
            </div>

          </div>

          <footer className="footer">
            <span>© 2026 StockFlow. All rights reserved.</span>
            <span>Smart Inventory Management System</span>
          </footer>

        </section>
      </main>
    </div>
  );
}

export default App;

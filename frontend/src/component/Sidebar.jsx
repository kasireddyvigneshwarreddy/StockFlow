
import {
  LayoutDashboard,
  Package,
  Warehouse,
  Truck,
  ShoppingCart,
  ChartNoAxesCombined,
  Users,
  Settings,
  Boxes,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Products", icon: Package },
  { name: "Inventory", icon: Warehouse },
  { name: "Suppliers", icon: Truck },
  { name: "Purchases", icon: ShoppingCart },
  { name: "Sales", icon: ChartNoAxesCombined },
  { name: "Customers", icon: Users },
];

function Sidebar() {
  return (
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

      <p className="menu-heading">MAIN MENU</p>

      <nav className="navigation">
        {menuItems.map((item, index) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`nav-item ${index === 0 ? "active" : ""}`}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button className="nav-item">
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="profile">
          <div className="avatar">AD</div>
          <div className="profile-info">
            <strong>Admin User</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;

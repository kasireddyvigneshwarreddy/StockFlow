
import { Search, Bell, Menu } from "lucide-react";

function Header() {
  return (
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
          <input placeholder="Search anything..." />
        </div>

        <button className="notification-button">
          <Bell size={20} />
          <span></span>
        </button>

        <div className="top-avatar">AD</div>
      </div>
    </header>
  );
}

export default Header;

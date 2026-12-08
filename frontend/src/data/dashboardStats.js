
import {
  Package,
  Warehouse,
  ShoppingCart,
  AlertTriangle,
} from "lucide-react";

export const dashboardStats = [
  {
    id: 1,
    title: "Total Products",
    value: "2,450",
    change: "+12.5%",
    icon: Package,
    color: "blue",
  },
  {
    id: 2,
    title: "Stock Value",
    value: "₹8,45,000",
    change: "+8.2%",
    icon: Warehouse,
    color: "purple",
  },
  {
    id: 3,
    title: "Total Sales",
    value: "₹2,45,800",
    change: "+18.4%",
    icon: ShoppingCart,
    color: "green",
  },
  {
    id: 4,
    title: "Low Stock Items",
    value: "18",
    change: "Needs attention",
    icon: AlertTriangle,
    color: "orange",
  },
];

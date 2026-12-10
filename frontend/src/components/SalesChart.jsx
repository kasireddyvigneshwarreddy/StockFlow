
import { useEffect, useState } from "react";
import { api } from "../services/api";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";


function SalesChart() {
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.getSales(), api.getPurchases()])
      .then(([salesResponse, purchaseResponse]) => {
        const now = new Date();
        const months = Array.from({ length: 12 }, (_, index) => {
          const date = new Date(now.getFullYear(), now.getMonth() - 11 + index, 1);
          const key = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
          return { key, month: date.toLocaleString("en-IN", { month: "short" }), sales: 0, purchases: 0 };
        });
        const byMonth = new Map(months.map((month) => [month.key, month]));
        (salesResponse.data || []).forEach((sale) => {
          const date = new Date(sale.saleDate || sale.createdAt);
          const key = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
          if (byMonth.has(key)) byMonth.get(key).sales += Number(sale.totalAmount || 0);
        });
        (purchaseResponse.data || []).forEach((purchase) => {
          const date = new Date(purchase.purchaseDate || purchase.createdAt);
          const key = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
          if (byMonth.has(key)) byMonth.get(key).purchases += Number(purchase.totalAmount || 0);
        });
        if (active) setSalesData(months.map(({ month, sales, purchases }) => ({ month, sales, purchases })));
      })
      .catch((err) => { if (active) setError(err.message || "Unable to load chart data."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <div className="panel sales-panel">
      <div className="panel-header">
        <div>
          <h3>Sales Overview</h3>
          <p>Monthly sales and purchase performance</p>
        </div>
      </div>

      {error && <p className="product-form-error" role="alert">{error}</p>}
      {loading ? <p>Loading sales overview...</p> : <div className="sales-chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={salesData}>
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => `${value / 1000}k`} />
            <Tooltip formatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`} />
            <Legend />

            <Area
              type="monotone"
              dataKey="sales"
              name="Sales"
              stroke="#2563eb"
              strokeWidth={3}
              fill="url(#salesFill)"
            />

            <Area
              type="monotone"
              dataKey="purchases"
              name="Purchases"
              stroke="#8b5cf6"
              strokeWidth={2}
              fill="none"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>}
    </div>
  );
}

export default SalesChart;
